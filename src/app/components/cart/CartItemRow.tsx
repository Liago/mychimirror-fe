"use client";

import Image from "next/image";
import Link from "next/link";

import { useI18n } from "@/components/i18n/I18nProvider";
import type { CartItem } from "@/lib/cartShared";
import { formatPrice } from "@/utility/utils";
import { useCart } from "./CartProvider";
import QuantityInput from "./QuantityInput";

type Props = {
	item: CartItem;
	onNavigate?: () => void;
};

const CartItemRow = ({ item, onNavigate }: Props) => {
	const { t, href } = useI18n();
	const { updateItem, removeItem, pending } = useCart();

	return (
		<li className="flex gap-5 border-b border-filetto py-5">
			{item.image && (
				<Link href={href(item.uri)} onClick={onNavigate} tabIndex={-1} aria-hidden="true" className="shrink-0">
					<Image
						src={item.image.url}
						alt=""
						width={96}
						height={120}
						className="h-[120px] w-24 object-cover"
					/>
				</Link>
			)}
			<div className="flex min-w-0 flex-1 flex-col gap-3">
				<div className="flex items-start justify-between gap-3">
					<Link
						href={href(item.uri)}
						onClick={onNavigate}
						className="text-[1.5rem] leading-tight decoration-1 underline-offset-[5px] hover:underline"
					>
						{item.name}
					</Link>
					<span className="shrink-0 font-semibold">{formatPrice(item.lineTotal)}</span>
				</div>
				<div className="flex flex-wrap items-center justify-between gap-3">
					<QuantityInput
						value={item.quantity}
						max={item.maxQuantity}
						onChange={(q) => updateItem(item.key, q)}
						disabled={pending}
						label={t.shop.quantityOf(item.name)}
					/>
					<button
						type="button"
						onClick={() => removeItem(item.key)}
						disabled={pending}
						aria-label={t.cart.remove(item.name)}
						className="collegamento min-h-11 text-voce disabled:opacity-50"
					>
						{t.cart.removeShort}
					</button>
				</div>
			</div>
		</li>
	);
};

export default CartItemRow;
