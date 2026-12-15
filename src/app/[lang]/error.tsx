"use client";

import { useEffect } from "react";

import { useI18n } from "@/components/i18n/I18nProvider";
import Button from "@/components/ui/Button";

type Props = {
	error: Error & { digest?: string };
	reset: () => void;
};

export default function ErrorPage({ error, reset }: Props) {
	const { t } = useI18n();
	useEffect(() => {
		console.error(error);
	}, [error]);

	return (
		<main className="contenitore flex min-h-[560px] flex-col items-start justify-center py-16">
			<h1 className="text-titolo">
				{t.common.errorTitle}
			</h1>
			<p className="mt-5 max-w-[560px] text-guida">
				{t.common.errorText}
			</p>
			<div className="mt-8">
				<Button onClick={reset}>{t.common.retry}</Button>
			</div>
		</main>
	);
}
