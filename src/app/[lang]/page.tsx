import type { Metadata } from "next";

import { fetchPostList, resolveUri } from "@/lib/content";
import { buildJsonLd, fetchYoastHead, yoastToMetadata } from "@/lib/seo";
import JsonLd from "@/components/ui/JsonLd";
import { bookQuote, fetchCatalog, firstSentences, type BookEntry } from "@/lib/books";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { orFallback } from "@/lib/wordpress";
import BookShelf, { type ShelfBook } from "@/components/home/BookShelf";
import Hero from "@/components/home/Hero";
import LatestPills from "@/components/home/LatestPills";
import MirrorBand from "@/components/home/MirrorBand";
import PressSection from "@/components/home/PressSection";
import { formatPrice } from "@/utility/utils";

// Dati Yoast della pagina WordPress impostata come home
async function homeYoast() {
	const front = await resolveUri("/");
	return front ? fetchYoastHead(`/wp/v2/pages/${front.databaseId}`) : null;
}

type Props = {
	params: Promise<{ lang: string }>;
};

async function getLang(params: Props["params"]): Promise<Locale> {
	const { lang } = await params;
	return isLocale(lang) ? lang : "it";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const lang = await getLang(params);
	return yoastToMetadata(await homeYoast(), {
		fallbackTitle: "MyChicMirror",
		lang,
		path: "/",
		translated: true,
		...(lang === "en"
			? { title: "MyChicMirror", description: getDict(lang).home.description }
			: {}),
	});
}

/** Solo i dati che servono allo scaffale, che è un componente client. */
function toShelfBook(book: BookEntry, lang: Locale): ShelfBook {
	const t = getDict(lang).books;
	return {
		key: book.key,
		title: book.title,
		cover: book.cover,
		meta: [
			book.year,
			book.details.pages && t.pages(book.details.pages),
			book.product && formatPrice(book.product.price),
		]
			.filter(Boolean)
			.join(", "),
		plot: firstSentences(book.plot.join(" "), 420),
		uri: book.uri,
		stores: book.stores,
		quote: bookQuote(book),
	};
}

export default async function Home({ params }: Props) {
	const lang = await getLang(params);
	const t = getDict(lang).home;
	const [latest, { books }, yoast] = await Promise.all([
		orFallback(fetchPostList({ page: 1, perPage: 5 }), null),
		fetchCatalog(),
		homeYoast(),
	]);

	return (
		<main>
			{lang === "it" && <JsonLd json={buildJsonLd(yoast)} />}
			<Hero lang={lang} />
			{books.length > 0 && (
				<section id="libri" className="sezione overflow-x-clip bg-argento">
					<div className="contenitore">
						<h2 className="text-sezione">{t.booksTitle}</h2>
						<p className="mt-3 text-tenue-argento">{t.booksText}</p>
						<BookShelf books={books.map((book) => toShelfBook(book, lang))} />
					</div>
				</section>
			)}
			<LatestPills posts={latest?.posts ?? []} lang={lang} />
			<PressSection lang={lang} />
			<MirrorBand lang={lang} />
		</main>
	);
}
