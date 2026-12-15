import type { BookEntry } from "@/lib/books";
import { bookPressQuotes } from "@/lib/editorial";
import { getDict, type Locale } from "@/lib/i18n";
import type { Product, ProductReview } from "@/lib/shop";
import BookGrid from "@/components/shop/BookGrid";
import ProductDetailsTable from "@/components/shop/ProductDetailsTable";
import ReaderReviews, { fromBooksDb, fromShop } from "@/components/shop/ReaderReviews";
import BookCover from "@/components/ui/BookCover";
import StoreLinks from "@/components/ui/StoreLinks";
import { formatPrice, formatThemeDate } from "@/utility/utils";

type Props = {
	book: BookEntry;
	product: Product;
	others: BookEntry[];
	shopReviews: ProductReview[];
	lang: Locale;
};

/**
 * Scheda di un libro: si compra sui siti delle librerie, non qui. Per questo non
 * mostra la disponibilità di WooCommerce ("Esaurito").
 */
const BookView = ({ book, product, others, shopReviews, lang }: Props) => {
	const dict = getDict(lang);
	const t = dict.books;
	const { publisher, released, pages, format, isbn } = book.details;
	const labels = t.detailLabels;
	const details = [
		{ label: labels.publisher, value: publisher },
		{ label: labels.released, value: released && formatThemeDate(released, dict.dateLocale) },
		{ label: labels.pages, value: pages && String(pages) },
		{ label: labels.format, value: format },
		{ label: labels.isbn, value: isbn },
	].filter((d): d is { label: string; value: string } => Boolean(d.value));
	// Le stesse recensioni sono spesso in entrambi gli archivi: quelle dello shop hanno la firma
	const reviews = shopReviews.length ? fromShop(shopReviews) : fromBooksDb(book.reviews);
	const press = book.bookId ? bookPressQuotes[book.bookId] : undefined;

	return (
		<main>
			<section className="bg-argento">
				<div className="contenitore grid items-end gap-x-16 gap-y-10 pt-10 md:grid-cols-2 lg:pt-[72px]">
					<div className="mx-auto w-full max-w-[280px] md:max-w-[400px]">
						<BookCover
							src={book.cover}
							alt={t.coverOf(book.title)}
							sizes="(min-width: 768px) 400px, 280px"
							priority
						/>
					</div>
					<div className="pb-14 md:self-center md:pb-[88px]">
						<h1 lang="it" className="break-words text-titolo">
							{book.title}
						</h1>
						<p className="mt-4 text-guida">
							{[t.author, book.year].filter(Boolean).join(", ")}
						</p>
						<p className="mt-6 text-[2.25rem] leading-none">
							{product.onSale && (
								<del className="mr-3 text-guida text-tenue-argento">
									{formatPrice(product.regularPrice)}
								</del>
							)}
							{formatPrice(product.price)}
						</p>
						<div className="mt-8">
							<StoreLinks stores={book.stores} label={t.buyOn} note={t.buyNote} />
						</div>
					</div>
				</div>
			</section>

			<div className="contenitore sezione grid items-start gap-x-16 gap-y-16 md:grid-cols-2">
				<div className="grid gap-16">
					{book.plot.length > 0 && (
						<section>
							<h2 className="text-sottosezione">{t.plot}</h2>
							<div lang="it" className="mt-4 grid gap-4 text-testo md:text-guida">
								{book.plot.map((paragraph) => (
									<p key={paragraph}>{paragraph}</p>
								))}
							</div>
						</section>
					)}
					{details.length > 0 && (
						<section>
							<h2 className="text-sottosezione">{t.details}</h2>
							<ProductDetailsTable details={details} />
						</section>
					)}
				</div>
				<div className="grid gap-16">
					{(reviews.length > 0 || book.reviewsOpen) && (
						<ReaderReviews
							title={t.readers}
							reviews={reviews}
							productId={product.id}
							productSlug={product.slug}
							open={book.reviewsOpen}
							lang={lang}
						/>
					)}
					{press && (
						<section>
							<h2 className="text-sottosezione">{t.press}</h2>
							<figure className="mt-6 text-nota">
								<blockquote lang="it">«{press.excerpt}»</blockquote>
								<figcaption className="mt-2 text-tenue">{press.source}</figcaption>
							</figure>
							<p className="text-nota">
								<a
									href={press.href}
									target="_blank"
									rel="noopener noreferrer"
									className="collegamento inline-block py-2"
								>
									{t.readArticle("Sololibri")}
								</a>
							</p>
						</section>
					)}
				</div>
			</div>

			{others.length > 0 && (
				<section className="sezione bg-argento">
					<div className="contenitore">
						<h2 className="mb-10 text-sottosezione">{t.others}</h2>
						<BookGrid books={others} lang={lang} size="sm" />
					</div>
				</section>
			)}
		</main>
	);
};

export default BookView;
