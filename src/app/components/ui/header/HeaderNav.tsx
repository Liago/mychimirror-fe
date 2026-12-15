"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useI18n } from "@/components/i18n/I18nProvider";
import type { MenuItem } from "@/lib/data";
import { stripLocale } from "@/lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";

const linkClassName =
	"border-b-2 border-transparent py-3 text-voce transition-colors hover:border-vinaccia aria-[current]:border-vinaccia";

type Props = {
	menuItems: MenuItem[];
};

const HeaderNav = ({ menuItems }: Props) => {
	const { t, href } = useI18n();
	const pathname = stripLocale(usePathname());
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const openerRef = useRef<HTMLButtonElement>(null);

	// La home è il logo; i libri vengono per primi
	const items = menuItems
		.filter((item) => item.uri !== "/")
		.sort((a, b) => Number(b.uri === "/shop/") - Number(a.uri === "/shop/"));
	// La scheda di un libro fa parte di "Libri"
	const current = /^\/product(-category)?\//.test(pathname) ? "/shop/" : pathname;
	const currentOf = (uri: string) =>
		uri === pathname ? "page" : uri === current ? "true" : undefined;
	const close = () => setIsMenuOpen(false);

	useEffect(() => {
		if (!isMenuOpen) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key !== "Escape") return;
			setIsMenuOpen(false);
			openerRef.current?.focus();
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [isMenuOpen]);

	return (
		<header className="sticky top-0 z-40 border-b border-argento bg-white">
			<div className="mx-auto flex h-20 max-w-[1376px] items-center justify-between gap-6 px-5 md:px-8">
				<Link href={href("/")} rel="home" onClick={close} className="shrink-0">
					<Image
						src="/images/logo.png"
						alt="MyChicMirror"
						width={766}
						height={143}
						unoptimized
						preload
						className="h-10 w-auto md:h-11"
					/>
				</Link>

				<nav aria-label={t.nav.mainMenu} className="hidden lg:block">
					<ul className="flex items-center gap-8">
						{items.map((item) => (
							<li key={item.uri}>
								<Link
									href={href(item.uri)}
									aria-current={currentOf(item.uri)}
									className={linkClassName}
								>
									{t.nav.labels[item.uri] ?? item.label}
								</Link>
							</li>
						))}
						<li className="ml-2">
							<LanguageSwitcher className={`${linkClassName} text-tenue`} />
						</li>
					</ul>
				</nav>

				<button
					ref={openerRef}
					type="button"
					aria-expanded={isMenuOpen}
					aria-controls="mobile-menu"
					onClick={() => setIsMenuOpen((v) => !v)}
					className="-mr-3 min-h-12 px-3 text-voce focus-visible:-outline-offset-[3px] font-semibold lg:hidden"
				>
					{isMenuOpen ? t.nav.close : t.nav.menu}
				</button>
			</div>

			<nav
				id="mobile-menu"
				aria-label={t.nav.mainMenu}
				hidden={!isMenuOpen}
				className="absolute inset-x-0 top-full max-h-[calc(100dvh-80px)] overflow-y-auto border-b border-filetto bg-white lg:hidden"
			>
				<ul className="contenitore pb-8 pt-2">
					{items.map((item) => (
						<li key={item.uri} className="border-b border-argento">
							<Link
								href={href(item.uri)}
								aria-current={currentOf(item.uri)}
								onClick={close}
								className="block py-3.5 text-[1.75rem] leading-tight aria-[current]:text-vinaccia aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-8"
							>
								{t.nav.labels[item.uri] ?? item.label}
							</Link>
						</li>
					))}
					<li>
						<LanguageSwitcher className="block py-4 text-tenue" />
					</li>
				</ul>
			</nav>
		</header>
	);
};

export default HeaderNav;
