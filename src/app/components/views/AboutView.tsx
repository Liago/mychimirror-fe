import Image from "next/image";

import type { Page } from "@/lib/content";
import { getDict, pageTitle, type Locale } from "@/lib/i18n";
import { localizePage } from "@/lib/postLocale";
import PageTitle from "@/components/ui/PageTitle";
import { cleanText } from "@/utility/utils";

type Props = {
	page: Page;
	lang: Locale;
};

const toText = (html: string) =>
	cleanText(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

/**
 * "Chi sono": i testi e la foto vengono dalla pagina WordPress. La frase in cui
 * Cristiana si presenta ("Ah dimenticavo… il mio nome è Cristiana") è il titolo, il
 * motto in fondo è nella fascia con il riflesso.
 */
export default function AboutView({ page, lang }: Props) {
	const html = localizePage(page.content, lang);
	const paragraphs = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
		.map((m) => toText(m[1]))
		.filter(Boolean);

	// "...sono una raccontastorie, innamorata della vita": il titolo finisce al mestiere
	const introIndex = paragraphs.findIndex((p) => /^(Ah|Oh),? /.test(p));
	const [, title, rest] = (paragraphs[introIndex] ?? "").match(
		/^(.+?(?:raccontastorie|storyteller)),\s*(.+)$/
	) ?? [null, paragraphs[introIndex] ?? pageTitle(lang, page.uri, page.title), undefined];
	const lead = rest && rest.charAt(0).toUpperCase() + rest.slice(1);

	// L'ultimo paragrafo introduce il motto: "Il filo conduttore di questo progetto è..."
	const body = paragraphs.filter((_, i) => i !== introIndex);
	const mottoIntro = body.at(-1)?.endsWith(":") ? body.pop() : undefined;
	const heading = html.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i)?.[1];
	const motto = heading ? toText(heading).replace(/[“”"]/g, "") : getDict(lang).about.motto;

	// La foto è una sola, nella parte italiana della pagina
	const photo = page.content.match(/<img\b[^>]*\bsrc="([^"]+)"/i)?.[1];
	const photoUrl = photo?.match(/mychicmirror\.com\/wp-content\/uploads\/[^?"]+/)?.[0];

	return (
		<main>
			<section className="contenitore pb-16 lg:pb-[88px]">
				<PageTitle
					title={title}
					lead={lead}
					className="pb-10 pt-12 lg:max-w-[1000px] lg:pb-14 lg:pt-20"
				/>
				<div className="grid items-start gap-x-16 gap-y-10 md:grid-cols-2">
					<div className="grid gap-5 md:text-guida">
						{body.map((paragraph) => (
							<p key={paragraph}>{paragraph}</p>
						))}
					</div>
					{photoUrl && (
						<Image
							src={`https://cms.${photoUrl}`}
							alt="Cristiana Sammarini"
							width={1000}
							height={1000}
							sizes="(min-width: 768px) 560px, 100vw"
							className="h-auto w-full"
						/>
					)}
				</div>
			</section>
			<section className="overflow-hidden bg-argento pb-8 pt-16 text-center lg:pb-10 lg:pt-[88px]">
				<div className="contenitore">
					{mottoIntro && <p className="mb-6 text-guida">{mottoIntro}</p>}
					<p className="text-[clamp(2.5rem,1.6rem+4.6vw,5rem)] leading-none text-vinaccia">{motto}</p>
					<p
						aria-hidden="true"
						className="-mt-1 -scale-y-100 select-none text-[clamp(2.5rem,1.6rem+4.6vw,5rem)] leading-none text-vinaccia [-webkit-mask-image:linear-gradient(transparent_20%,rgb(0_0_0/0.3))] [mask-image:linear-gradient(transparent_20%,rgb(0_0_0/0.3))]"
					>
						{motto}
					</p>
				</div>
			</section>
		</main>
	);
}
