"use client";

import { useEffect } from "react";
import Link from "next/link";

import { useI18n } from "@/components/i18n/I18nProvider";
import { formatPrice } from "@/utility/utils";
import { buttonClassName } from "@/components/ui/Button";
import CartItemRow from "./CartItemRow";
import { useCart } from "./CartProvider";

/**
 * Bottone flottante in basso a sinistra e finestra del carrello.
 */
const MiniCart = () => {
	const { t, href } = useI18n();
	const { cart, isOpen, open, close, error } = useCart();
	const count = cart?.itemsCount ?? 0;

	useEffect(() => {
		if (!isOpen) return;
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [isOpen, close]);

	return (
		<>
			{/* Nascosto finché lo shop è chiuso: per riattivarlo, "hidden" torna "flex" */}
			<button
				type="button"
				onClick={open}
				aria-label={t.cart.open(count)}
				className="fixed bottom-6 left-6 z-40 hidden h-[60px] w-[60px] items-center justify-center rounded border border-bordo bg-white lg:bottom-10 lg:left-10"
			>
				<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
					<path d="M3 9h18l-2 11H5L3 9z" />
					<path d="M8 9l4-6 4 6" />
				</svg>
				<span
					className="absolute -top-[10px] left-10 flex h-[30px] w-[30px] items-center justify-center rounded-full bg-vinaccia text-[1rem] font-semibold text-white"
				>
					{count}
				</span>
			</button>

			{isOpen && (
				<div
					className="fixed inset-0 z-50 flex items-center justify-center bg-inchiostro/70 p-4"
					onClick={close}
				>
					<div
						role="dialog"
						aria-modal="true"
						aria-label={t.cart.title}
						onClick={(e) => e.stopPropagation()}
						className="flex max-h-full w-[520px] max-w-full flex-col rounded bg-white"
					>
						<div className="flex shrink-0 items-center justify-between border-b border-filetto py-3 pl-6 pr-3">
							<p className="text-scheda">{t.cart.title}</p>
							<button
								type="button"
								autoFocus
								onClick={close}
								aria-label={t.cart.close}
								className="min-h-12 px-3 text-voce font-semibold"
							>
								{t.nav.close}
							</button>
						</div>

						{error && <p className="px-6 pt-4 font-semibold text-errore">{error}</p>}

						{cart && cart.items.length > 0 ? (
							<>
								<ul className="overflow-y-auto px-6">
									{cart.items.map((item) => (
										<CartItemRow key={item.key} item={item} onNavigate={close} />
									))}
								</ul>
								<div className="shrink-0 p-6">
									<div className="flex justify-between">
										<span>{t.cart.subtotal}</span>
										<span className="font-semibold">{formatPrice(cart.subtotal)}</span>
									</div>
									<div className="mt-4 flex flex-wrap gap-3">
										{/* Link "pieno": la route /checkout/ reindirizza a WordPress */}
										{/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
										<a href="/checkout/" className={buttonClassName()}>
											{t.cart.checkout}
										</a>
										<Link
											href={href("/cart/")}
											onClick={close}
											className={buttonClassName("outlined")}
										>
											{t.cart.view}
										</Link>
									</div>
								</div>
							</>
						) : (
							<p className="p-6">{t.cart.empty}</p>
						)}
					</div>
				</div>
			)}
		</>
	);
};

export default MiniCart;
