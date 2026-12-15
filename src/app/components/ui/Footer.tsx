import Image from "next/image";
import Link from "next/link";

import { PRESS_URI, retailers } from "@/lib/editorial";
import { getDict, localePath, type Locale } from "@/lib/i18n";

type FooterLink = { label: string; href: string };

const linkClassName =
	"inline-block py-2 underline decoration-1 underline-offset-4 transition-colors hover:text-vinaccia-chiaro";

const Column = ({ title, links }: { title: string; links: FooterLink[] }) => (
	<div>
		<h2 className="font-bold">{title}</h2>
		<ul className="mt-1">
			{links.map(({ label, href }) => (
				<li key={href}>
					{href.startsWith("http") ? (
						<a href={href} target="_blank" rel="noopener noreferrer" className={linkClassName}>
							{label}
						</a>
					) : (
						<Link href={href} className={linkClassName}>
							{label}
						</Link>
					)}
				</li>
			))}
		</ul>
	</div>
);

const Footer = ({ lang }: { lang: Locale }) => {
	const t = getDict(lang);
	const page = (uri: string, label = t.nav.labels[uri]) => ({
		label,
		href: localePath(lang, uri),
	});

	return (
		<footer className="bg-vinaccia text-nota text-white">
			<div className="contenitore pb-24 pt-14 md:pb-10">
				<div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr] lg:gap-x-12">
					<div className="col-span-2 max-w-[340px] lg:col-span-1">
						<Image
							src="/images/logo-bianco.png"
							alt="MyChicMirror"
							width={766}
							height={143}
							unoptimized
							className="h-11 w-auto"
						/>
						<p className="mt-5 text-vinaccia-chiaro">{t.footer.motto}</p>
					</div>
					<Column
						title={t.footer.site}
						links={[
							page("/shop/"),
							page("/blog/"),
							page("/about/"),
							page(PRESS_URI, t.home.press),
						]}
					/>
					<Column
						title={t.footer.stores}
						links={retailers.map(({ name, href }) => ({ label: name, href }))}
					/>
					<Column
						title={t.footer.contacts}
						links={[
							page("/contacts/", t.footer.write),
							page("/privacy-policy/", t.nav.privacy),
						]}
					/>
				</div>
				<p className="mt-12 text-[1.125rem] text-vinaccia-chiaro">
					© {new Date().getFullYear()} MyChicMirror. {t.footer.photoCredit}
				</p>
			</div>
		</footer>
	);
};

export default Footer;
