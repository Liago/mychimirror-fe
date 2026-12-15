"use client";

import { useState, useTransition } from "react";

import { useI18n } from "@/components/i18n/I18nProvider";
import { submitProductReviewAction } from "@/lib/actions";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import FormFeedback, { type Feedback } from "@/components/ui/FormFeedback";

type Props = {
	productId: number;
	productSlug: string;
};

const ProductReviewForm = ({ productId, productSlug }: Props) => {
	const { lang, t } = useI18n();
	const [rating, setRating] = useState(0);
	const [review, setReview] = useState("");
	const [author, setAuthor] = useState("");
	const [email, setEmail] = useState("");
	const [pending, startTransition] = useTransition();
	const [feedback, setFeedback] = useState<Feedback>(null);

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setFeedback(null);
		startTransition(async () => {
			const result = await submitProductReviewAction({
				productId,
				productSlug,
				rating,
				review,
				author,
				email,
			});
			if (result.ok) {
				setFeedback({
					type: "success",
					message: result.pending
						? t.shop.reviewPending
						: t.shop.reviewPublished,
				});
				setRating(0);
				setReview("");
				setAuthor("");
				setEmail("");
			} else {
				setFeedback({
					type: "error",
					message: lang === "it" ? result.error : t.common.formError,
				});
			}
		});
	};

	return (
		<form onSubmit={handleSubmit} className="grid gap-6">
			<p>{t.post.emailNote}</p>
			<fieldset>
				<legend className="font-semibold">{t.shop.yourRating}</legend>
				<div className="-ml-2 mt-1 flex">
					{t.shop.ratings.map((label, i) => {
						const value = i + 1;
						return (
							<label
								key={value}
								className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded text-[2rem] leading-none transition-colors hover:text-vinaccia has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-vinaccia ${
									value <= rating ? "text-vinaccia" : "text-bordo"
								}`}
							>
								<input
									type="radio"
									name="rating"
									required
									value={value}
									checked={rating === value}
									onChange={() => setRating(value)}
									className="sr-only"
									aria-label={t.shop.ratingLabel(value, label)}
								/>
								<span aria-hidden="true">{value <= rating ? "★" : "☆"}</span>
							</label>
						);
					})}
				</div>
			</fieldset>
			<Field
				multiline
				label={t.shop.yourReview}
				required
				value={review}
				onChange={(e) => setReview(e.target.value)}
			/>
			<Field
				label={t.post.yourName}
				required
				autoComplete="name"
				value={author}
				onChange={(e) => setAuthor(e.target.value)}
			/>
			<Field
				label={t.post.yourEmail}
				type="email"
				required
				autoComplete="email"
				value={email}
				onChange={(e) => setEmail(e.target.value)}
			/>
			<FormFeedback feedback={feedback} />
			<div>
				<Button type="submit" disabled={pending}>
					{pending ? t.post.sending : t.shop.sendReview}
				</Button>
			</div>
		</form>
	);
};

export default ProductReviewForm;
