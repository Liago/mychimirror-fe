import { PRESS_URI, featuredQuote, featuredVideo } from "@/lib/editorial";
import { getDict, localePath, type Locale } from "@/lib/i18n";
import Button from "@/components/ui/Button";
import YouTubeFacade from "./YouTubeFacade";

/**
 * Intervista televisiva e citazione della stampa.
 */
const PressSection = ({ lang }: { lang: Locale }) => {
	const t = getDict(lang).home;
	return (
		<section id="stampa" className="sezione bg-cipria">
			<div className="contenitore">
				<h2 className="text-sezione">{t.pressTitle}</h2>
				<div className="mt-10 grid items-start gap-10 md:grid-cols-2 lg:gap-16">
					<figure>
						<div className="relative aspect-[16/9] w-full bg-inchiostro">
							<YouTubeFacade
								youtubeId={featuredVideo.youtubeId}
								title={featuredVideo.title}
							/>
						</div>
						<figcaption className="mt-4">{t.interviewCaption}</figcaption>
					</figure>
					<div>
						<figure>
							<blockquote lang="it" className="text-citazione">
								«{featuredQuote.text}»
							</blockquote>
							<figcaption className="mt-4">
								{featuredQuote.author},{" "}
								<a
									href={featuredQuote.href}
									target="_blank"
									rel="noopener noreferrer"
									className="collegamento"
								>
									{featuredQuote.book}
								</a>
							</figcaption>
						</figure>
						<div className="mt-10">
							<Button href={localePath(lang, PRESS_URI)} variant="outlined">
								{t.seePress}
							</Button>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
};

export default PressSection;
