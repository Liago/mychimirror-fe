"use client";

import { useState, useTransition } from "react";

import { useI18n } from "@/components/i18n/I18nProvider";
import { createCommentAction } from "@/lib/actions";
import Button from "./Button";
import Field from "./Field";
import FormFeedback, { type Feedback } from "./FormFeedback";

type Props = {
	postDatabaseId: number;
	postUri: string;
	/** Commento a cui si risponde */
	parentId?: string;
};

/**
 * Form per un commento o per una risposta.
 */
const CommentForm = ({ postDatabaseId, postUri, parentId }: Props) => {
	const { lang, t } = useI18n();
	const [author, setAuthor] = useState("");
	const [authorEmail, setAuthorEmail] = useState("");
	const [authorUrl, setAuthorUrl] = useState("");
	const [content, setContent] = useState("");
	const [pending, startTransition] = useTransition();
	const [feedback, setFeedback] = useState<Feedback>(null);

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setFeedback(null);
		startTransition(async () => {
			const result = await createCommentAction({
				postDatabaseId,
				postUri,
				parentId,
				author,
				authorEmail,
				authorUrl,
				content,
			});
			if (result.ok) {
				setFeedback({
					type: "success",
					message: result.pending ? t.post.commentPending : t.post.commentPublished,
				});
				setAuthor("");
				setAuthorEmail("");
				setAuthorUrl("");
				setContent("");
			} else {
				setFeedback({
					type: "error",
					message: lang === "it" ? result.error : t.common.formError,
				});
			}
		});
	};

	return (
		<form onSubmit={handleSubmit} className="mt-6 grid gap-6">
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
				value={authorEmail}
				onChange={(e) => setAuthorEmail(e.target.value)}
			/>
			{!parentId && (
				<Field
					label={t.post.website}
					hint={t.common.optional}
					type="url"
					autoComplete="url"
					value={authorUrl}
					onChange={(e) => setAuthorUrl(e.target.value)}
				/>
			)}
			<Field
				multiline
				label={t.post.yourComment}
				required
				value={content}
				onChange={(e) => setContent(e.target.value)}
			/>
			<FormFeedback feedback={feedback} />
			<div>
				<Button type="submit" disabled={pending}>
					{pending ? t.post.sending : t.post.sendComment}
				</Button>
			</div>
		</form>
	);
};

export default CommentForm;
