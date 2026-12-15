import Image from "next/image";
import Link from "next/link";

import type { PostSummary } from "@/lib/content";
import { getDict, localePath, type Locale } from "@/lib/i18n";
import { localizeTitle } from "@/lib/postLocale";
import { formatThemeDate } from "@/utility/utils";

type Props = {
	post: PostSummary;
	lang: Locale;
	priority?: boolean;
};

/**
 * Racconto nelle griglie: foto, titolo sotto la foto, data e prime parole.
 */
const PostCard = ({ post, lang, priority = false }: Props) => (
	<article className="group relative">
		<div className="relative aspect-[4/5] bg-argento">
			{post.image && (
				<Image
					src={post.image.url}
					alt=""
					fill
					sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
					className="object-cover"
					preload={priority}
				/>
			)}
		</div>
		<h2 className="mt-5 text-scheda">
			<Link
				href={localePath(lang, post.uri)}
				className="decoration-1 underline-offset-[5px] after:absolute after:inset-0 group-hover:underline"
				dangerouslySetInnerHTML={{ __html: localizeTitle(post.title, lang) }}
			/>
		</h2>
		<p className="mt-2 text-nota text-tenue">
			<time dateTime={post.date.slice(0, 10)}>
				{formatThemeDate(post.date, getDict(lang).dateLocale)}
			</time>
		</p>
		<p className="mt-2">{post.opening[lang]}</p>
	</article>
);

/** Griglia regolare dei racconti. */
export const postGridClassName =
	"grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-14";

export default PostCard;
