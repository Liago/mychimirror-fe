import type { Metadata } from "next";

import { getDict, isLocale, localePath, type Locale } from "@/lib/i18n";
import { languageAlternates } from "@/lib/seo";
import ContactForm from "@/components/ui/ContactForm";
import PageTitle from "@/components/ui/PageTitle";

type Props = {
	params: Promise<{ lang: string }>;
};

/** Nomi come compaiono nella scheda di Google Play */
const APP_NAME = "MyChicMirror2";
const DEVELOPER_NAME = "Andrea Zampierolo";

const PATH = "/elimina-account/";

async function getLang(params: Props["params"]): Promise<Locale> {
	const { lang } = await params;
	return isLocale(lang) ? lang : "it";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const lang = await getLang(params);
	const t = getDict(lang).deleteAccount;
	return {
		title: { absolute: `${t.metaTitle} - MyChicMirror` },
		description: t.metaDescription,
		alternates: {
			canonical: localePath(lang, PATH),
			languages: languageAlternates(PATH),
		},
	};
}

/**
 * Link "Elimina account" della sezione Sicurezza dei dati su Google Play:
 * Google chiede una pagina che citi app e sviluppatore e mostri subito
 * come chiedere l'eliminazione, anche senza l'app installata.
 */
export default async function DeleteAccountPage({ params }: Props) {
	const t = getDict(await getLang(params)).deleteAccount;

	return (
		<main className="contenitore pb-16 lg:pb-28">
			<PageTitle title={t.title} lead={t.intro(APP_NAME, DEVELOPER_NAME)} />
			<div className="grid max-w-[760px] gap-16">
				<section aria-labelledby="delete-in-app">
					<h2 id="delete-in-app" className="text-sottosezione">
						{t.inAppTitle}
					</h2>
					<ol className="my-5 list-decimal space-y-1 pl-7">
						{t.inAppSteps.map((step) => (
							<li key={step}>{step}</li>
						))}
					</ol>
					<p>{t.inAppNote}</p>
				</section>

				<section aria-labelledby="delete-form">
					<h2 id="delete-form" className="text-sottosezione">
						{t.formTitle}
					</h2>
					<p className="mb-8 mt-5">{t.formText}</p>
					<ContactForm
						subject={t.formSubject}
						messageLabel={t.formNote}
						messageOptional
						submitLabel={t.formSubmit}
						sentMessage={t.formSent}
					/>
				</section>

				<section aria-labelledby="delete-data">
					<h2 id="delete-data" className="text-sottosezione">
						{t.dataTitle}
					</h2>
					<ul className="my-5 list-disc space-y-1 pl-7">
						{t.deletedData.map((item) => (
							<li key={item}>{item}</li>
						))}
					</ul>
					<p>{t.retainedData}</p>
				</section>
			</div>
		</main>
	);
}
