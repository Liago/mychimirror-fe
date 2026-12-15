import type { Page } from "@/lib/content";
import { getDict, pageTitle, type Locale } from "@/lib/i18n";
import Notice from "@/components/ui/Notice";
import PageTitle from "@/components/ui/PageTitle";
import WPContent from "@/components/ui/WPContent";

type Props = {
	page: Page;
	lang: Locale;
};

/**
 * Pagina WordPress generica: titolo e contenuto Gutenberg. È scritta solo in
 * italiano: nella versione inglese lo dice un avviso. (About ha la sua vista.)
 */
export default function PageView({ page, lang }: Props) {
	return (
		<main className="contenitore pb-16 lg:pb-28">
			<PageTitle title={pageTitle(lang, page.uri, page.title)} />
			<div className="max-w-[760px]">
				{lang === "en" && <Notice>{getDict(lang).common.italianOnly}</Notice>}
				<WPContent html={page.content} />
			</div>
		</main>
	);
}
