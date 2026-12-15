import { getDict, type Locale } from "@/lib/i18n";
import ContactForm from "@/components/ui/ContactForm";
import PageTitle from "@/components/ui/PageTitle";

type Props = {
	lang: Locale;
};

/**
 * Pagina contatti: il form di Contact Form 7 è rifatto in React e inviato
 * via REST, perché l'HTML del plugin non funziona fuori da WordPress.
 */
export default function ContactView({ lang }: Props) {
	const t = getDict(lang).contact;
	return (
		<main className="contenitore grid items-start gap-x-16 pb-16 md:grid-cols-2 md:pt-12 lg:pb-28 lg:pt-20">
			<PageTitle title={t.title} lead={t.lead} className="pb-10 pt-12 md:p-0" />
			<ContactForm />
		</main>
	);
}
