import Image from "next/image";
import Link from "next/link";

import { fetchAdjacentPosts, type Post } from "@/lib/content";
import { LOCALES, getDict, localePath, termName, type Locale } from "@/lib/i18n";
import { localizePost } from "@/lib/postLocale";
import { SITE_URL } from "@/lib/site";
import { orFallback } from "@/lib/wordpress";
import AudioPlayer from "@/components/ui/AudioPlayer";
import Comments from "@/components/ui/Comments";
import Notice from "@/components/ui/Notice";
import PostCategories from "@/components/ui/PostCategories";
import PostNavigation from "@/components/ui/PostNavigation";
import WPContent from "@/components/ui/WPContent";
import { cleanText, formatThemeDate } from "@/utility/utils";

type Props = {
	post: Post;
	lang: Locale;
	/** Percorso della stessa pagina senza lingua, se non è l'URI dell'articolo (anteprime) */
	path?: string;
};

export default async function PostView({ post, lang, path = post.uri }: Props) {
	const { previous, next } = await orFallback(fetchAdjacentPosts(post.date), {
		previous: null,
		next: null,
	});

	const t = getDict(lang);
	const content = localizePost(post, lang);
	const category =
		post.categories.find((c) => c.uri.endsWith("/pillole-emotive/")) ?? post.categories[0];
	const otherLang = LOCALES.find((l) => l !== lang) as Locale;

	return (
		<main>
			<article>
				<header className="contenitore grid items-center gap-x-16 gap-y-8 pt-8 md:grid-cols-2 lg:pt-16">
					<div className={`min-w-0 ${post.image ? "" : "md:col-span-2"}`}>
						{category && (
							<p>
								<Link
									href={localePath(lang, category.uri)}
									className="collegamento inline-block py-1.5"
								>
									{termName(lang, category.name)}
								</Link>
							</p>
						)}
						<h1
							className="mt-3 break-words text-titolo"
							dangerouslySetInnerHTML={{ __html: content.title }}
						/>
						<p className="mt-4 text-tenue">
							<time dateTime={post.date.slice(0, 10)}>
								{formatThemeDate(post.date, t.dateLocale)}
							</time>
							, {t.post.readingTime(content.readingMinutes)}
						</p>
						{content.audio && (
							<div className="mt-8">
								<AudioPlayer
									key={content.audio.url}
									src={content.audio.url}
									label={content.audio.italianOnly ? t.post.listenItalian : t.post.listen}
								/>
							</div>
						)}
						{content.hasTranslation && (
							<p className="mt-5">
								{/* Link normale: la lingua si cambia con un caricamento completo, come nel selettore */}
								<a
									href={localePath(otherLang, path)}
									hrefLang={otherLang}
									lang={otherLang}
									className="collegamento inline-block py-1.5"
								>
									{t.post.readOther}
								</a>
							</p>
						)}
					</div>
					{post.image && (
						<div className="relative h-[380px] md:h-[560px]">
							<Image
								src={post.image.url}
								alt={post.image.alt}
								fill
								sizes="(min-width: 768px) 560px, 100vw"
								className="object-cover"
								preload
							/>
						</div>
					)}
				</header>
				<div className="mx-auto max-w-[752px] px-5 pb-4 pt-12 lg:pt-[72px]">
					{lang === "en" && !content.hasTranslation && (
						<Notice>{t.common.italianOnly}</Notice>
					)}
					<WPContent html={content.html} className="post-body" />
					<PostCategories
						categories={post.categories}
						shareUrl={`${SITE_URL}${localePath(lang, post.uri)}`}
						shareTitle={cleanText(content.title)}
						lang={lang}
					/>
					<PostNavigation previous={previous} next={next} lang={lang} />
				</div>
			</article>
			<div className="mx-auto max-w-[752px] px-5 pb-16 lg:pb-24">
				<Comments
					comments={post.comments}
					postDatabaseId={post.databaseId}
					postUri={post.uri}
					lang={lang}
				/>
			</div>
		</main>
	);
}
