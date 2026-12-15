import { notFound } from "next/navigation";

import { fetchPostList, type Archive } from "@/lib/content";
import { termName, type Locale } from "@/lib/i18n";
import PageTitle from "@/components/ui/PageTitle";
import Pagination from "@/components/ui/Pagination";
import PostCard, { postGridClassName } from "@/components/ui/PostCard";

export const ARCHIVE_PER_PAGE = 15;

type Props = {
	archive: Archive;
	page: number;
	lang: Locale;
};

/**
 * Archivio di una categoria o di un tag, paginato come su WordPress
 * (/category/<slug>/page/<n>/).
 */
export default async function ArchiveView({ archive, page, lang }: Props) {
	const list = await fetchPostList({
		page,
		perPage: ARCHIVE_PER_PAGE,
		...(archive.kind === "category"
			? { categoryId: archive.databaseId }
			: { tagId: archive.databaseId }),
	});
	if (!list) notFound();

	return (
		<main className="contenitore pb-16 lg:pb-28">
			<PageTitle title={termName(lang, archive.name)} />
			<div className={postGridClassName}>
				{list.posts.map((post, i) => (
					<PostCard key={post.databaseId} post={post} lang={lang} priority={i < 3} />
				))}
			</div>
			<Pagination
				baseUri={archive.uri}
				page={list.page}
				totalPages={list.totalPages}
				lang={lang}
			/>
		</main>
	);
}
