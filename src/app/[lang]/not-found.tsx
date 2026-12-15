"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import Button from "@/components/ui/Button";

// Client component: not-found.tsx non riceve i params, la lingua arriva dal layout
export default function NotFound() {
	const { t, href } = useI18n();

	return (
		<main className="contenitore flex min-h-[560px] flex-col items-start justify-center py-16">
			<title>{`${t.common.notFoundTitle} - MyChicMirror`}</title>
			<h1 className="text-titolo">
				{t.common.notFoundTitle}
			</h1>
			<p className="mt-5 max-w-[560px] text-guida">{t.common.notFoundText}</p>
			<div className="mt-8">
				<Button href={href("/")}>{t.common.backHome}</Button>
			</div>
		</main>
	);
}
