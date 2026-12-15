import { getDict, localePath, type Locale } from "@/lib/i18n";
import Button from "@/components/ui/Button";

/**
 * Chiusura della home: la frase da cui nasce MyChicMirror. Continua nel piè di
 * pagina, che ha lo stesso colore.
 */
const MirrorBand = ({ lang }: { lang: Locale }) => {
	const t = getDict(lang).home;
	return (
		<section className="bg-vinaccia pb-10 pt-16 text-white lg:pb-16 lg:pt-24">
			<div className="contenitore">
				<p className="max-w-[900px] text-balance text-[2.375rem] leading-[1.2] lg:text-[3.125rem]">
					{t.mirrorPhrase}
				</p>
				<div className="mt-8">
					<Button href={localePath(lang, "/about/")} variant="light">
						{t.readAbout}
					</Button>
				</div>
			</div>
		</section>
	);
};

export default MirrorBand;
