import { notFound } from "next/navigation";

import { fetchPostList, resolveUri, type Page } from "@/lib/content";
import { getDict, pageTitle, type Locale } from "@/lib/i18n";
import LoadMorePosts from "@/components/ui/LoadMorePosts";
import PageTitle from "@/components/ui/PageTitle";

// La pagina /blog/ di WordPress (Elementor) mostra la categoria "Pillole Emotive"
const BLOG_CATEGORY_URI = "/category/blog/pillole-emotive/";
const BLOG_PER_PAGE = 9;

type Props = {
	page: Page;
	lang: Locale;
};

export default async function BlogView({ page, lang }: Props) {
	const category = await resolveUri(BLOG_CATEGORY_URI);
	if (!category || category.kind !== "category") notFound();

	const initial = await fetchPostList({
		page: 1,
		perPage: BLOG_PER_PAGE,
		categoryId: category.databaseId,
	});
	if (!initial) notFound();

	return (
		<main className="contenitore pb-16 lg:pb-28">
			<PageTitle title={pageTitle(lang, page.uri, page.title)} lead={getDict(lang).post.lead} />
			<LoadMorePosts
				initial={initial}
				categoryId={category.databaseId}
				perPage={BLOG_PER_PAGE}
			/>
		</main>
	);
}
