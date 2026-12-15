import Image from "next/image";
import Link from "next/link";

import { localePath, type Locale } from "@/lib/i18n";
import type { Product } from "@/lib/shop";
import { formatPrice } from "@/utility/utils";

type Props = {
	product: Product;
	lang: Locale;
	/** Prodotti della prima riga: immagine caricata subito (LCP) */
	priority?: boolean;
};

/**
 * Prodotto che non è un libro: immagine, nome e prezzo.
 */
const ProductCard = ({ product, lang, priority = false }: Props) => {
	const image = product.images[0];

	return (
		<li className="group relative">
			<div className="relative aspect-[4/5] overflow-hidden bg-argento">
				{image && (
					<Image
						src={image.url}
						alt={image.alt || product.name}
						fill
						sizes="(min-width: 768px) 360px, 100vw"
						className="object-cover"
						preload={priority}
					/>
				)}
			</div>
			<h2 className="mt-5 text-scheda">
				<Link
					href={localePath(lang, product.uri)}
					className="decoration-1 underline-offset-[5px] after:absolute after:inset-0 group-hover:underline"
				>
					{product.name}
				</Link>
			</h2>
			<p className="mt-2 text-nota text-tenue">{formatPrice(product.price)}</p>
		</li>
	);
};

export default ProductCard;
