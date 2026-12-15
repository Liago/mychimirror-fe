import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { buildJsonLd, fetchYoastHead, yoastToMetadata } from "@/lib/seo";
import { fetchCatalog } from "@/lib/books";
import { fetchProductCategory, fetchProducts } from "@/lib/shop";
import JsonLd from "@/components/ui/JsonLd";
import PageTitle from "@/components/ui/PageTitle";
import BookGrid from "@/components/shop/BookGrid";
import ProductGrid from "@/components/shop/ProductGrid";

type Props = {
	params: Promise<{ lang: string; slug: string }>;
};

export async function generateStaticParams() {
	return [];
}

const categoryYoast = (slug: string) =>
	fetchYoastHead("/wp/v2/product_cat", { slug });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug } = await params;
	const category = await fetchProductCategory(slug);
	if (!category) return {};
	return yoastToMetadata(await categoryYoast(slug), {
		fallbackTitle: `${category.name} Archivi`,
	});
}

export default async function ProductCategoryPage({ params }: Props) {
	const { lang: rawLang, slug } = await params;
	const lang: Locale = isLocale(rawLang) ? rawLang : "it";
	const category = await fetchProductCategory(slug);
	if (!category) notFound();

	const [products, { books }, yoast] = await Promise.all([
		fetchProducts(category.id),
		fetchCatalog(),
		categoryYoast(category.slug),
	]);
	const ids = new Set(products.map((p) => p.id));
	const categoryBooks = books.filter((b) => b.product && ids.has(b.product.id));
	const bookIds = new Set(categoryBooks.map((b) => b.product?.id));
	const others = products.filter((p) => !bookIds.has(p.id));

	return (
		<>
			{lang === "it" && <JsonLd json={buildJsonLd(yoast)} />}
			<main className={categoryBooks.length ? "bg-argento" : undefined}>
				<div className="contenitore pb-16 lg:pb-24">
					<PageTitle title={category.name} lead={getDict(lang).shop.results(products.length)} />
					{categoryBooks.length > 0 && <BookGrid books={categoryBooks} lang={lang} />}
					{(others.length > 0 || !categoryBooks.length) && (
						<div className={categoryBooks.length ? "mt-16" : ""}>
							<ProductGrid products={others} lang={lang} priority={!categoryBooks.length} />
						</div>
					)}
				</div>
			</main>
		</>
	);
}
