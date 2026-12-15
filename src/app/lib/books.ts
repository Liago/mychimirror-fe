import { cleanText } from "@/utility/utils";

import { fetchBooks, type Book, type BookReview } from "./data";
import { readerQuotes } from "./editorial";
import {
	fetchProductDescriptions,
	fetchProducts,
	type Product,
	type ProductDescription,
} from "./shop";
import { orFallback } from "./wordpress";

// Un libro sul sito unisce due sorgenti: il prodotto WooCommerce (copertina piatta,
// prezzo, trama, link alle librerie) e il database dei libri (anno, pagine, recensioni).

export type Store = { name: string; url: string };

export type BookDetails = {
	publisher?: string;
	/** Data ISO, es. "2024-10-23" */
	released?: string;
	pages?: number;
	format?: string;
	isbn?: string;
};

export type BookEntry = {
	key: string;
	/** Id nel database dei libri, null se il libro c'è solo in WooCommerce */
	bookId: number | null;
	/** Scheda del libro, null se non ha un prodotto in WooCommerce */
	uri: string | null;
	title: string;
	year: number | null;
	cover: string;
	plot: string[];
	stores: Store[];
	details: BookDetails;
	reviews: BookReview[];
	product: Product | null;
	reviewsOpen: boolean;
};

// Librerie nell'ordine in cui compaiono i bottoni
const STORES: { name: string; host: RegExp }[] = [
	{ name: "Santelli", host: /(^|\.)santellionline\.it$/ },
	{ name: "Rossini Editore", host: /(^|\.)rossinieditore\.(com|it)$/ },
	{ name: "laFeltrinelli", host: /(^|\.)lafeltrinelli\.it$/ },
	{ name: "IBS", host: /(^|\.)ibs\.it$/ },
	{ name: "Mondadori Store", host: /(^|\.)mondadoristore\.it$/ },
	{ name: "Amazon", host: /(^|\.)(amazon\.\w+|amzn\.(eu|to))$/ },
];

/** Link alle librerie scritti nella descrizione breve del prodotto. */
function parseStores(shortHtml: string): Store[] {
	const stores: Store[] = [];
	for (const [, href] of shortHtml.matchAll(/<a\b[^>]*\bhref="(https?:[^"]+)"/gi)) {
		const url = cleanText(href);
		if (!URL.canParse(url)) continue;
		const host = new URL(url).hostname;
		const name = STORES.find((s) => s.host.test(host))?.name;
		if (name && !stores.some((s) => s.name === name)) stores.push({ name, url });
	}
	const order = (s: Store) => STORES.findIndex((x) => x.name === s.name);
	return stores.sort((a, b) => order(a) - order(b));
}

const plainText = (html: string) =>
	cleanText(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

/** Trama: i paragrafi della descrizione breve prima della linea che precede i negozi. */
function parsePlot(shortHtml: string): string[] {
	const [beforeStores] = shortHtml.split(/<hr\b/i);
	return beforeStores
		.split(/<p\b[^>]*>/i)
		.slice(1)
		.map((chunk) => plainText(chunk.split(/<\/p>/i)[0]))
		.filter(Boolean);
}

const MONTHS = [
	"gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
	"luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre",
];

/**
 * Dettagli scritti nella descrizione del prodotto come righe "Etichetta : valore",
 * es. "Editore : Rossini Editore (23 ottobre 2024)".
 */
function parseDetails(html: string): BookDetails {
	const details: BookDetails = {};
	for (const line of html.split(/<br\b[^>]*>|<\/p>/i)) {
		// I testi copiati da Amazon contengono caratteri invisibili di direzione
		const text = plainText(line).replace(/[‎‏]/g, "");
		const [, label, value] = text.match(/^([^:]+?)\s*:\s*(.+)$/) ?? [];
		if (!value) continue;
		if (/^editore/i.test(label)) {
			details.publisher = value.replace(/\s*\(.*$/, "").trim();
			const date = value.match(/\((\d{1,2})\s+(\p{L}+)\s+(\d{4})/u);
			const month = date ? MONTHS.indexOf(date[2].toLowerCase()) + 1 : 0;
			if (date && month) {
				details.released = [date[3], month, date[1]]
					.map((n) => String(n).padStart(2, "0"))
					.join("-");
			}
		} else if (/^copertina/i.test(label)) {
			details.pages = parseInt(value, 10) || undefined;
		} else if (/^dimensioni/i.test(label)) {
			details.format = value.replace(/\s+x\s+/g, " × ");
		} else if (/^isbn/i.test(label)) {
			details.isbn = value;
		}
	}
	return details;
}

/** "Se me l’avessero detto" e "Se me l'avessero detto" sono lo stesso libro. */
const titleKey = (title: string) =>
	title
		.normalize("NFD")
		.toLowerCase()
		.replace(/[^a-z0-9]/g, "");

function toEntry(
	book: Book | null,
	product: Product | null,
	description?: ProductDescription
): BookEntry {
	const details = parseDetails(description?.html ?? "");
	const plot = parsePlot(description?.shortHtml ?? "");
	return {
		key: product?.slug ?? `book-${book?.id}`,
		bookId: book?.id ?? null,
		uri: product?.uri ?? null,
		title: product?.name ?? book?.title ?? "",
		year: book?.publicationYear || Number(details.released?.slice(0, 4)) || null,
		cover: product?.images[0]?.url ?? book?.cover ?? "",
		plot: plot.length ? plot : (book?.plot.split(/\n+/).filter(Boolean) ?? []),
		stores: parseStores(description?.shortHtml ?? ""),
		details: { ...details, pages: details.pages ?? (book?.pages || undefined) },
		reviews: book?.reviews ?? [],
		product,
		reviewsOpen: description?.reviewsOpen ?? false,
	};
}

/**
 * Libri dal più recente al più vecchio e, a parte, gli altri prodotti del catalogo.
 * È un libro un prodotto con lo stesso titolo nel database dei libri o con almeno un
 * link a una libreria.
 */
export async function fetchCatalog(): Promise<{ books: BookEntry[]; others: Product[] }> {
	const [products, descriptions, dbBooks] = await Promise.all([
		orFallback(fetchProducts(), []),
		orFallback(fetchProductDescriptions(), new Map<string, ProductDescription>()),
		orFallback(fetchBooks(), []),
	]);

	const byTitle = new Map(dbBooks.map((b) => [titleKey(b.title), b]));
	const books: BookEntry[] = [];
	const others: Product[] = [];
	for (const product of products) {
		const key = titleKey(product.name);
		const book = byTitle.get(key) ?? null;
		byTitle.delete(key);
		const entry = toEntry(book, product, descriptions.get(product.slug));
		if (book || entry.stores.length) books.push(entry);
		else others.push(product);
	}
	// Libri già nel database ma senza ancora un prodotto
	byTitle.forEach((book) => books.push(toEntry(book, null)));

	books.sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || (b.bookId ?? 0) - (a.bookId ?? 0));
	return { books, others };
}

/** Inizio di un testo, tagliato alla fine di una frase. */
export function firstSentences(text: string, max: number): string {
	if (text.length <= max) return text;
	const cut = text.slice(0, max);
	const end = Math.max(...[". ", "! ", "? "].map((mark) => cut.lastIndexOf(mark)));
	return end > 0 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/** Frase di un lettore da mostrare accanto al libro. */
export function bookQuote(book: BookEntry): { text: string; author?: string } | null {
	const chosen = book.bookId ? readerQuotes[book.bookId] : undefined;
	if (chosen) return chosen;
	const review = book.reviews[0];
	return review
		? { text: firstSentences(review.review, 160), author: review.user || undefined }
		: null;
}
