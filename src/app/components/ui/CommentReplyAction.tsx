"use client";

import { useState } from "react";

import { useI18n } from "@/components/i18n/I18nProvider";
import CommentForm from "./CommentForm";

type Props = {
	postDatabaseId: number;
	postUri: string;
	parentId: string;
};

const CommentReplyAction = (props: Props) => {
	const { t } = useI18n();
	const [open, setOpen] = useState(false);

	return (
		<div>
			<button
				type="button"
				aria-expanded={open}
				onClick={() => setOpen((v) => !v)}
				className="collegamento min-h-11 text-voce"
			>
				{open ? t.post.cancel : t.post.reply}
			</button>
			{open && <CommentForm {...props} />}
		</div>
	);
};

export default CommentReplyAction;
