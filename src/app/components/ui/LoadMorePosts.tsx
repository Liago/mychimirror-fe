"use client";

import { useState, useTransition } from "react";

import { useI18n } from "@/components/i18n/I18nProvider";
import { loadPostListAction } from "@/lib/actions";
import type { PostList } from "@/lib/content";
import Button from "./Button";
import FormFeedback from "./FormFeedback";
import PostCard, { postGridClassName } from "./PostCard";

type Props = {
	initial: PostList;
	categoryId: number;
	perPage: number;
};

/**
 * Griglia dei racconti con il bottone che carica la pagina successiva. Un bottone
 * e non lo scroll infinito: così si arriva sempre al piè di pagina.
 */
const LoadMorePosts = ({ initial, categoryId, perPage }: Props) => {
	const { lang, t } = useI18n();
	const [posts, setPosts] = useState(initial.posts);
	const [page, setPage] = useState(initial.page);
	const [failed, setFailed] = useState(false);
	const [pending, startTransition] = useTransition();

	const loadMore = () => {
		setFailed(false);
		startTransition(async () => {
			const next = await loadPostListAction({ page: page + 1, perPage, categoryId }).catch(
				() => null
			);
			if (!next) {
				setFailed(true);
				return;
			}
			setPosts((prev) => [...prev, ...next.posts]);
			setPage(next.page);
		});
	};

	return (
		<>
			<div className={postGridClassName}>
				{posts.map((post, i) => (
					<PostCard key={post.databaseId} post={post} lang={lang} priority={i < 3} />
				))}
			</div>
			{page < initial.totalPages && (
				<div className="mt-16 flex flex-col items-center gap-4 text-center">
					<FormFeedback
						feedback={failed ? { type: "error", message: t.common.morePostsError } : null}
					/>
					<Button variant="outlined" onClick={loadMore} disabled={pending}>
						{pending ? t.common.loading : t.common.morePosts}
					</Button>
				</div>
			)}
		</>
	);
};

export default LoadMorePosts;
