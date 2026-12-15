import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { fetchCatalog } from "@/lib/books";
import {
	fetchProduct,
	fetchProductDescription,
	fetchProductReviews,
	fetchRelatedProducts,
} from "@/lib/shop";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildJsonLd, fetchYoastHead, productSchema, yoastToMetadata } from "@/lib/seo";
import { orFallback } from "@/lib/wordpress";
import JsonLd from "@/components/ui/JsonLd";
import BookView from "@/components/views/BookView";
import ProductView from "@/components/views/ProductView";

type Props = {
	params: Promise<{ lang: string; slug: string }>;
};

export async function generateStaticParams() {
	return [];
}

const productYoast = (slug: string) => fetchYoastHead("/wp/v2/product", { slug });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug } = await params;
	const product = await fetchProduct(slug);
	if (!product) return {};
	return yoastToMetadata(await productYoast(slug), { fallbackTitle: product.name });
}

export default async function ProductPage({ params }: Props) {
	const { lang: rawLang, slug } = await params;
	const lang: Locale = isLocale(rawLang) ? rawLang : "it";
	const product = await fetchProduct(slug);
	if (!product) notFound();

	const [{ books }, reviews, yoast] = await Promise.all([
		fetchCatalog(),
		orFallback(fetchProductReviews(product.id), []),
		productYoast(product.slug),
	]);
	const jsonLd = (
		<JsonLd json={buildJsonLd(lang === "it" ? yoast : null, [productSchema(product)])} />
	);

	const book = books.find((b) => b.product?.id === product.id);
	if (book) {
		return (
			<>
				{jsonLd}
				<BookView
					book={book}
					product={product}
					others={books.filter((b) => b !== book)}
					shopReviews={reviews}
					lang={lang}
				/>
			</>
		);
	}

	const [description, related] = await Promise.all([
		orFallback(fetchProductDescription(product.slug), {
			html: "",
			shortHtml: "",
			reviewsOpen: false,
		}),
		orFallback(fetchRelatedProducts(product), []),
	]);
	return (
		<>
			{jsonLd}
			<ProductView
				product={product}
				description={description}
				reviews={reviews}
				related={related}
				lang={lang}
			/>
		</>
	);
}
