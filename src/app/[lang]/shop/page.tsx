import type { Metadata } from "next";

import { fetchCatalog } from "@/lib/books";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { buildJsonLd, fetchYoastHead, yoastToMetadata } from "@/lib/seo";
import JsonLd from "@/components/ui/JsonLd";
import PageTitle from "@/components/ui/PageTitle";
import BookGrid from "@/components/shop/BookGrid";
import ProductGrid from "@/components/shop/ProductGrid";

const shopYoast = () => fetchYoastHead("/wp/v2/pages", { slug: "shop" });

export async function generateMetadata(): Promise<Metadata> {
	return yoastToMetadata(await shopYoast(), { fallbackTitle: "Libri" });
}

type Props = {
	params: Promise<{ lang: string }>;
};

async function getLang(params: Props["params"]): Promise<Locale> {
	const { lang } = await params;
	return isLocale(lang) ? lang : "it";
}

export default async function ShopPage({ params }: Props) {
	const lang = await getLang(params);
	const t = getDict(lang);
	const [{ books, others }, yoast] = await Promise.all([fetchCatalog(), shopYoast()]);

	return (
		<>
			{lang === "it" && <JsonLd json={buildJsonLd(yoast)} />}
			<main>
				<section className="bg-argento pb-16 lg:pb-24">
					<div className="contenitore">
						<PageTitle title={t.shop.title} lead={t.books.lead} />
						{books.length ? (
							<BookGrid books={books} lang={lang} />
						) : (
							<p>{t.shop.noProducts}</p>
						)}
					</div>
				</section>
				{others.length > 0 && (
					<section className="contenitore sezione">
						<h2 className="mb-10 text-sottosezione">{t.books.otherProducts}</h2>
						<ProductGrid products={others} lang={lang} />
					</section>
				)}
			</main>
		</>
	);
}
