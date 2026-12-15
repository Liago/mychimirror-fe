"use client";

import { useState } from "react";
import Image from "next/image";

import { useI18n } from "@/components/i18n/I18nProvider";

type Props = {
	youtubeId: string;
	title: string;
};

/**
 * Copertina del video con pulsante play: l'iframe di YouTube (circa 1 MB di
 * script, cookie di terze parti) si carica solo quando l'utente fa clic.
 */
const YouTubeFacade = ({ youtubeId, title }: Props) => {
	const { t } = useI18n();
	const [playing, setPlaying] = useState(false);

	if (playing) {
		return (
			<iframe
				className="absolute inset-0 h-full w-full"
				src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&autoplay=1`}
				title={title}
				allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
				referrerPolicy="strict-origin-when-cross-origin"
				allowFullScreen
			/>
		);
	}

	return (
		<button
			type="button"
			onClick={() => setPlaying(true)}
			aria-label={t.home.watchInterview}
			className="group absolute inset-0 h-full w-full"
		>
			<Image
				src={`https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`}
				alt=""
				fill
				unoptimized
				className="object-cover"
			/>
			<span className="absolute bottom-5 left-5 inline-flex min-h-12 items-center gap-2.5 rounded bg-white px-5 text-voce font-semibold text-vinaccia transition-colors group-hover:bg-vinaccia-chiaro">
				<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
					<path d="M7 4v16l13-8z" />
				</svg>
				{t.home.watchInterview}
			</span>
		</button>
	);
};

export default YouTubeFacade;
