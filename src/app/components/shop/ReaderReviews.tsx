import type { BookReview } from "@/lib/data";
import { getDict, type Locale } from "@/lib/i18n";
import type { ProductReview } from "@/lib/shop";
import { cleanText, formatThemeDate } from "@/utility/utils";
import ProductReviewForm from "./ProductReviewForm";

const VISIBLE = 3;

export type ReaderReview = {
	key: string;
	text: string;
	author: string;
	rating: number;
	date?: string;
	link?: string | null;
};

const toPlainText = (html: string) =>
	cleanText(html.replace(/<\/p>\s*<p\b[^>]*>/gi, "\n").replace(/<[^>]+>/g, " ")).replace(
		/[^\S\n]+/g,
		" "
	);

export const fromShop = (reviews: ProductReview[]): ReaderReview[] =>
	reviews.map((r) => ({
		key: `shop-${r.id}`,
		text: toPlainText(r.html),
		author: r.reviewer,
		rating: r.rating,
		date: r.date,
	}));

export const fromBooksDb = (reviews: BookReview[]): ReaderReview[] =>
	reviews.map((r) => ({
		key: `db-${r.id}`,
		text: r.review,
		author: r.user,
		rating: r.rating,
		link: r.link,
	}));

const Review = ({ review, lang }: { review: ReaderReview; lang: Locale }) => {
	const t = getDict(lang);
	return (
		// Più piccola della trama: così non si confondono le parole dei lettori con il libro
		<figure className="text-nota">
			<blockquote lang="it" className="whitespace-pre-line">
				«{review.text}»
			</blockquote>
			<figcaption className="mt-2 text-tenue">
				{[
					review.author || t.books.readerQuote,
					review.rating > 0 && t.books.stars(review.rating),
					review.date && formatThemeDate(review.date, t.dateLocale),
				]
					.filter(Boolean)
					.join(", ")}
			</figcaption>
			{review.link && (
				<p>
					<a
						href={review.link}
						target="_blank"
						rel="noopener noreferrer"
						className="collegamento inline-block py-2"
					>
						{t.books.readOnStore}
					</a>
				</p>
			)}
		</figure>
	);
};

const summaryClassName =
	"collegamento inline-flex min-h-11 cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden";

type Props = {
	title: string;
	reviews: ReaderReview[];
	productId: number;
	productSlug: string;
	/** Si possono scrivere nuove recensioni */
	open: boolean;
	lang: Locale;
};

/**
 * Recensioni dei lettori: le prime visibili, le altre e il form a richiesta.
 */
const ReaderReviews = ({ title, reviews, productId, productSlug, open, lang }: Props) => {
	const t = getDict(lang);
	const visible = reviews.slice(0, VISIBLE);
	const hidden = reviews.slice(VISIBLE);

	return (
		<section aria-labelledby="reviews-title">
			<h2 id="reviews-title" className="text-sottosezione">
				{title}
			</h2>
			<div className="mt-6 grid gap-8">
				{visible.length ? (
					visible.map((r) => <Review key={r.key} review={r} lang={lang} />)
				) : (
					<p>{t.shop.noReviews}</p>
				)}
			</div>
			{hidden.length > 0 && (
				<details className="group mt-6">
					<summary className={`${summaryClassName} group-open:hidden`}>
						{t.books.moreReviews(hidden.length)}
					</summary>
					<div className="grid gap-8 pt-2">
						{hidden.map((r) => (
							<Review key={r.key} review={r} lang={lang} />
						))}
					</div>
				</details>
			)}
			{open && (
				<details className="mt-4">
					<summary className={summaryClassName}>{t.books.writeReview}</summary>
					<div className="pt-4">
						<ProductReviewForm productId={productId} productSlug={productSlug} />
					</div>
				</details>
			)}
		</section>
	);
};

export default ReaderReviews;
