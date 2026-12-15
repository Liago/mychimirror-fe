import { cleanText } from "@/utility/utils";

import { fetchGraphQL, fetchJSON } from "./wordpress";

export type BookReview = {
	id: number;
	/** Vuoto se nel DB manca la firma */
	user: string;
	review: string;
	rating: number;
	link: string | null;
};

export type Book = {
	id: number;
	title: string;
	plot: string;
	/** Copertina piatta, usata se il libro non ha un prodotto in WooCommerce */
	cover: string;
	pages: number;
	publicationYear: number;
	reviews: BookReview[];
};

type RawBook = {
	id: string | number;
	title: string;
	plot: string | null;
	cover: string;
	pages: string | number | null;
	publication_year: string | number;
	visible: string | number;
};

type RawReview = {
	id: string | number;
	user: string;
	review: string;
	rating: string | number;
	bookId: string | number;
	link?: string | null;
};

/**
 * Molte recensioni hanno "leggi di più" al posto del nome e la firma in fondo al
 * testo, dopo i puntini ("...cuore e anima... Nicoletta").
 */
function signedReview(user: string, review: string) {
	if (!/^leggi di più$/i.test(user)) return { user, review };
	const match = review.match(/^([\s\S]*?)\s*\.{2,}\s*(\p{Lu}\p{L}+)$/u);
	return match ? { user: match[2], review: `${match[1]}…` } : { user: "", review };
}

/**
 * Libri visibili, dal più recente al più vecchio, ognuno con le sue recensioni (endpoint PHP sul server WordPress, tabelle MySQL).
 */
export async function fetchBooks(): Promise<Book[]> {
	const [books, reviews] = await Promise.all([
		fetchJSON<{ data: RawBook[] }>(
			process.env.BOOKS_EDITED_DATA,
			"BOOKS_EDITED_DATA",
			// Il DB dei libri non avvisa quando cambia: aggiornamento ogni ora
			{ tags: ["books"], revalidate: 3600 }
		),
		fetchJSON<{ data: RawReview[] }>(
			process.env.BOOKS_REVIEWS_DATA,
			"BOOKS_REVIEWS_DATA",
			{ tags: ["reviews"], revalidate: 3600 }
		),
	]);

	return books.data
		.filter((b) => Number(b.visible) === 1)
		.map((b) => ({
			id: Number(b.id),
			title: cleanText(b.title),
			plot: cleanText(b.plot ?? ""),
			cover: b.cover,
			pages: Number(b.pages) || 0,
			publicationYear: Number(b.publication_year),
			reviews: reviews.data
				.filter((r) => Number(r.bookId) === Number(b.id))
				.map((r) => ({
					id: Number(r.id),
					...signedReview(cleanText(r.user), cleanText(r.review)),
					rating: Number(r.rating) || 0,
					link: r.link || null,
				})),
		}))
		.sort((a, b) => b.publicationYear - a.publicationYear || b.id - a.id);
}

export type MenuItem = {
	label: string;
	uri: string;
};

// Usato se WordPress non risponde, per non lasciare il sito senza navigazione
const FALLBACK_MENU: MenuItem[] = [
	{ label: "Home", uri: "/" },
	{ label: "Pillole Emotive", uri: "/blog/" },
	{ label: "Shop", uri: "/shop/" },
	{ label: "About Me", uri: "/about/" },
	{ label: "Contatti", uri: "/contacts/" },
];

export async function fetchMainMenu(): Promise<MenuItem[]> {
	try {
		const data = await fetchGraphQL<{
			menuItems: { nodes: { label: string; uri: string }[] };
		}>(
			/* GraphQL */ `
				query MainMenu {
					menuItems(
						first: 50
						where: { location: MAIN_NAVIGATION, parentId: "0" }
					) {
						nodes {
							label
							uri
						}
					}
				}
			`,
			undefined,
			{ tags: ["menu"] }
		);
		const items = data.menuItems.nodes;
		return items.length ? items : FALLBACK_MENU;
	} catch {
		return FALLBACK_MENU;
	}
}
