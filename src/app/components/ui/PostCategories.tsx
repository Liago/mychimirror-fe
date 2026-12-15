import Link from "next/link";

import type { TermLink } from "@/lib/content";
import { getDict, localePath, termName, type Locale } from "@/lib/i18n";

type Props = {
	categories: TermLink[];
	/** URL assoluto del post, per i link di condivisione */
	shareUrl: string;
	shareTitle: string;
	lang: Locale;
};

const shareLinks = (url: string, title: string) => {
	const u = encodeURIComponent(url);
	const t = encodeURIComponent(title);
	return [
		{ label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
		{ label: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
		{ label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
		{ label: "Pinterest", href: `https://pinterest.com/pin/create/button/?url=${u}&description=${t}` },
	];
};

/**
 * Riga in fondo all'articolo: categorie e condivisione.
 */
const PostCategories = ({ categories, shareUrl, shareTitle, lang }: Props) => {
	return (
		<div className="mt-14 grid gap-2 border-t border-filetto pt-6 text-voce">
			<ul className="flex flex-wrap gap-x-5">
				{categories.map((cat) => (
					<li key={cat.uri}>
						<Link href={localePath(lang, cat.uri)} className="collegamento inline-block py-2">
							{termName(lang, cat.name)}
						</Link>
					</li>
				))}
			</ul>
			<div className="flex flex-wrap items-baseline gap-x-5">
				<span id="share-label" className="text-tenue">
					{getDict(lang).post.share}
				</span>
				<ul aria-labelledby="share-label" className="flex flex-wrap gap-x-5">
					{shareLinks(shareUrl, shareTitle).map((link) => (
						<li key={link.label}>
							<a
								href={link.href}
								target="_blank"
								rel="noopener noreferrer"
								className="collegamento inline-block py-2"
							>
								{link.label}
							</a>
						</li>
					))}
				</ul>
			</div>
		</div>
	);
};

export default PostCategories;
