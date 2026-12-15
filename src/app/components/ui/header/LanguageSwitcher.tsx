"use client";

import { usePathname } from "next/navigation";

import { useI18n } from "@/components/i18n/I18nProvider";
import { LOCALES, LOCALE_COOKIE, localePath, stripLocale, type Locale } from "@/lib/i18n";

const ONE_YEAR = 60 * 60 * 24 * 365;

const saveChoice = (locale: Locale) => {
	document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
};

/**
 * Link alla stessa pagina nell'altra lingua; ricorda la scelta. È un link normale,
 * non <Link>: il prefetch partirebbe prima di salvare il cookie e i
 * redirect risponderebbero con la lingua precedente.
 */
const LanguageSwitcher = ({ className = "" }: { className?: string }) => {
	const { lang, t } = useI18n();
	const path = stripLocale(usePathname());
	const other = LOCALES.find((l) => l !== lang) as Locale;

	return (
		<a
			href={localePath(other, path)}
			hrefLang={other}
			lang={other}
			onClick={() => saveChoice(other)}
			className={className}
		>
			{t.nav.otherLanguage}
		</a>
	);
};

export default LanguageSwitcher;
