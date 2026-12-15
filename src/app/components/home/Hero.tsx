import Image from "next/image";

import { getDict, localePath, type Locale } from "@/lib/i18n";
import Button from "@/components/ui/Button";

/**
 * Apertura della home: chi è l'autrice, i due percorsi principali e la foto di
 * copertina, che a sinistra sfuma nel colore della parete.
 */
const Hero = ({ lang }: { lang: Locale }) => {
	const t = getDict(lang).home;
	return (
		<section className="relative overflow-hidden bg-parete lg:flex lg:h-[640px] lg:items-center">
			<div className="relative h-[380px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[56%] lg:[-webkit-mask-image:linear-gradient(90deg,transparent,#000_26%)] lg:[mask-image:linear-gradient(90deg,transparent,#000_26%)]">
				<Image
					alt={t.heroPhotoAlt}
					src={process.env.MAIN_IMAGE_COVER_URL as string}
					fill
					sizes="(min-width: 1024px) 56vw, 100vw"
					className="object-cover object-[50%_22%]"
					preload
				/>
			</div>
			<div className="contenitore relative">
				<div className="pb-10 pt-8 lg:w-1/2 lg:py-0">
					<h1 className="text-titolo">{t.heroTitle}</h1>
					<p className="mt-6 max-w-[480px] text-guida">{t.heroText}</p>
					<div className="mt-6 flex flex-wrap gap-3">
						<Button href="#libri">{t.discoverBooks}</Button>
						<Button href={localePath(lang, "/blog/")} variant="ink">
							{t.readPills}
						</Button>
					</div>
				</div>
			</div>
		</section>
	);
};

export default Hero;
