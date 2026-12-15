"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import Button, { buttonClassName } from "@/components/ui/Button";
import { formatPrice } from "@/utility/utils";
import CartItemRow from "./CartItemRow";
import { useCart } from "./CartProvider";

/**
 * Pagina carrello: righe modificabili, subtotale e passaggio al checkout.
 */
const CartView = () => {
	const { t, href } = useI18n();
	const { cart, error } = useCart();

	if (!cart) {
		return <p role="status">{t.common.loading}</p>;
	}

	if (!cart.items.length) {
		return (
			<div>
				<p>{t.cart.empty}</p>
				<div className="mt-8">
					<Button href={href("/shop/")}>{t.cart.backToShop}</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="grid grid-cols-1 items-start gap-12 md:grid-cols-[2fr_1fr] lg:gap-16">
			<div>
				{error && <p className="mb-4 font-semibold text-errore">{error}</p>}
				<ul className="border-t border-filetto">
					{cart.items.map((item) => (
						<CartItemRow key={item.key} item={item} />
					))}
				</ul>
			</div>
			<div>
				<h2 className="text-scheda">{t.cart.total}</h2>
				<div className="mt-5 flex justify-between border-b border-bordo pb-3">
					<span>{t.cart.subtotal}</span>
					<span className="font-semibold">{formatPrice(cart.subtotal)}</span>
				</div>
				{cart.needsShipping && (
					<p className="mt-3 text-nota text-tenue">
						{t.cart.shippingNote}
					</p>
				)}
				<div className="mt-8">
					{/* Link "pieno": la route /checkout/ reindirizza a WordPress */}
					{/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
					<a href="/checkout/" className={buttonClassName()}>
						{t.cart.checkout}
					</a>
				</div>
			</div>
		</div>
	);
};

export default CartView;
