import { getDict, type Locale } from "@/lib/i18n";
import type { Product, ProductDescription, ProductReview } from "@/lib/shop";
import AddToCartForm from "@/components/shop/AddToCartForm";
import ProductDetailsTable from "@/components/shop/ProductDetailsTable";
import ProductGallery from "@/components/shop/ProductGallery";
import ProductGrid from "@/components/shop/ProductGrid";
import ReaderReviews, { fromShop } from "@/components/shop/ReaderReviews";
import WPContent from "@/components/ui/WPContent";
import { formatPrice } from "@/utility/utils";

type Props = {
	product: Product;
	description: ProductDescription;
	reviews: ProductReview[];
	related: Product[];
	lang: Locale;
};

/**
 * Prodotto venduto direttamente sul sito (non un libro), es. il fazzoletto.
 */
const ProductView = ({ product, description, reviews, related, lang }: Props) => {
	const dict = getDict(lang);
	const t = dict.shop;
	// Peso e dimensioni arrivano da lib/shop.ts con l'etichetta italiana
	const labels: Record<string, string> = { Peso: t.weight, Dimensioni: t.dimensions };
	const details = product.details.map((d) => ({ ...d, label: labels[d.label] ?? d.label }));
	// La descrizione può essere un segnaposto (".")
	const hasDescription = /\p{L}/u.test(description.html.replace(/<[^>]+>/g, ""));
	const hasReviews = reviews.length > 0 || description.reviewsOpen;

	return (
		<main>
			<div className="contenitore sezione grid items-start gap-x-16 gap-y-10 md:grid-cols-2">
				<ProductGallery images={product.images} name={product.name} />
				<div>
					<h1 className="break-words text-titolo">{product.name}</h1>
					<p className="mt-6 text-[2.25rem] leading-none">
						{product.onSale && (
							<del className="mr-3 text-guida text-tenue">
								{formatPrice(product.regularPrice)}
							</del>
						)}
						{formatPrice(product.price)}
					</p>
					{product.purchasable ? (
						<AddToCartForm
							productId={product.id}
							productName={product.name}
							maxQuantity={product.maxQuantity}
						/>
					) : (
						!product.inStock && <p className="mt-6 font-semibold">{t.outOfStock}</p>
					)}
					<WPContent html={description.shortHtml} className="mt-8" />
				</div>
			</div>

			{(hasDescription || details.length > 0 || hasReviews) && (
				<div className="contenitore grid items-start gap-16 pb-16 md:grid-cols-2 lg:pb-24">
					{(hasDescription || details.length > 0) && (
						<div className="grid gap-16">
							{hasDescription && (
								<section>
									<h2 className="text-sottosezione">{t.description}</h2>
									<WPContent html={description.html} className="mt-4" />
								</section>
							)}
							{details.length > 0 && (
								<section>
									<h2 className="text-sottosezione">{dict.books.details}</h2>
									<ProductDetailsTable details={details} />
								</section>
							)}
						</div>
					)}
					{hasReviews && (
						<ReaderReviews
							title={t.reviews}
							reviews={fromShop(reviews)}
							productId={product.id}
							productSlug={product.slug}
							open={description.reviewsOpen}
							lang={lang}
						/>
					)}
				</div>
			)}

			{related.length > 0 && (
				<section className="contenitore pb-16 lg:pb-24">
					<h2 className="mb-10 text-sottosezione">{t.related}</h2>
					<ProductGrid products={related} lang={lang} />
				</section>
			)}
		</main>
	);
};

export default ProductView;
