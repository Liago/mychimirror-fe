import Image from "next/image";
import Link from "next/link";

import type { PostSummary } from "@/lib/content";
import { getDict, localePath, type Locale } from "@/lib/i18n";
import { localizeTitle } from "@/lib/postLocale";

type Props = {
	posts: PostSummary[];
	lang: Locale;
};

const titleLinkClassName =
	"decoration-1 underline-offset-[5px] after:absolute after:inset-0 group-hover:underline";

/**
 * Ultime Pillole Emotive: la più recente in grande, le altre in elenco.
 */
const LatestPills = ({ posts, lang }: Props) => {
	const t = getDict(lang).home;
	const [first, ...rest] = posts;
	if (!first) return null;

	return (
		<section className="contenitore sezione">
			<div className="flex flex-wrap items-baseline justify-between gap-3">
				<h2 className="text-sezione">{t.pillsTitle}</h2>
				<Link href={localePath(lang, "/blog/")} className="collegamento py-1.5">
					{t.allPills}
				</Link>
			</div>
			<div className="mt-10 grid items-center gap-10 md:grid-cols-2 lg:gap-16">
				<article className="group relative">
					{first.image && (
						<div className="relative h-[420px] lg:h-[440px]">
							<Image
								src={first.image.url}
								alt=""
								fill
								sizes="(min-width: 768px) 560px, 100vw"
								className="object-cover object-[50%_40%]"
							/>
						</div>
					)}
					<h3 className="mt-6 text-[2.25rem] leading-[1.1] lg:text-[2.625rem]">
						<Link
							href={localePath(lang, first.uri)}
							className={titleLinkClassName}
							dangerouslySetInnerHTML={{ __html: localizeTitle(first.title, lang) }}
						/>
					</h3>
					<p className="mt-3">{first.opening[lang]}</p>
				</article>
				<ul className="grid gap-8">
					{rest.map((post) => (
						<li key={post.databaseId}>
							<article className="group relative grid grid-cols-[112px_minmax(0,1fr)] items-center gap-6">
								<div className="relative h-28 w-28 bg-argento">
									{post.image && (
										<Image
											src={post.image.url}
											alt=""
											fill
											sizes="112px"
											className="object-cover"
										/>
									)}
								</div>
								<div>
									<h3 className="text-[1.75rem] leading-[1.15] lg:text-[1.875rem]">
										<Link
											href={localePath(lang, post.uri)}
											className={titleLinkClassName}
											dangerouslySetInnerHTML={{
												__html: localizeTitle(post.title, lang),
											}}
										/>
									</h3>
									<p className="mt-2 text-voce">{post.opening[lang]}</p>
								</div>
							</article>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
};

export default LatestPills;
