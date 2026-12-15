import type { Metadata } from "next";
import Image from "next/image";

import { pressPage } from "@/lib/editorial";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import PageTitle from "@/components/ui/PageTitle";
import { formatThemeDate } from "@/utility/utils";

type Props = {
	params: Promise<{ lang: string }>;
};

async function getLang(params: Props["params"]): Promise<Locale> {
	const { lang } = await params;
	return isLocale(lang) ? lang : "it";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	return {
		title: getDict(await getLang(params)).home.press,
		description: `${pressPage.subject}: ${pressPage.description}`,
		alternates: { canonical: "/portfolio-item/press/" },
	};
}

// Il tipo "portfolio-item" del tema non è esposto dalle API di WordPress:
// la rassegna stampa è statica (contenuti in lib/editorial.ts)
export default async function PressPage({ params }: Props) {
	const t = getDict(await getLang(params));

	return (
		<main className="contenitore pb-16 lg:pb-28">
			<PageTitle
				title={t.home.press}
				lead={`${pressPage.subject}, ${formatThemeDate(pressPage.date, t.dateLocale)}`}
			/>
			<div className="grid items-start gap-8 md:grid-cols-2">
				{pressPage.images.map((img, i) => (
					<Image
						key={img.url}
						src={img.url}
						alt={`${t.home.press}: ${pressPage.subject}`}
						width={img.width}
						height={img.height}
						sizes={i === 0 ? "(min-width: 1200px) 1136px, 100vw" : "(min-width: 768px) 560px, 100vw"}
						className={`h-auto w-full ${i === 0 ? "md:col-span-2" : ""}`}
						preload={i === 0}
					/>
				))}
			</div>
			<p className="mt-6 text-tenue">{pressPage.description}</p>
		</main>
	);
}
