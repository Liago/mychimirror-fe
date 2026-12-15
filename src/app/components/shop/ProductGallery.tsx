"use client";

import { useState } from "react";
import Image from "next/image";

import { useI18n } from "@/components/i18n/I18nProvider";
import type { ProductImage } from "@/lib/shop";

type Props = {
	images: ProductImage[];
	name: string;
};

/**
 * Immagine principale del prodotto con le miniature sotto, se ce ne sono più di una.
 */
const ProductGallery = ({ images, name }: Props) => {
	const { t } = useI18n();
	const [active, setActive] = useState(0);
	const main = images[active];
	if (!main) return null;

	return (
		<div className="max-w-[560px]">
			<Image
				src={main.url}
				alt={main.alt || name}
				width={main.width}
				height={main.height}
				sizes="(min-width: 1024px) 560px, 100vw"
				className="h-auto w-full"
				preload
			/>
			{images.length > 1 && (
				<ul className="mt-3 grid grid-cols-4 gap-3">
					{images.map((img, i) => (
						<li key={img.url}>
							<button
								type="button"
								onClick={() => setActive(i)}
								aria-label={t.shop.showImage(i + 1)}
								aria-current={i === active ? "true" : undefined}
								className="relative block aspect-[1/1] w-full opacity-70 transition-opacity hover:opacity-100 aria-[current=true]:opacity-100 aria-[current=true]:ring-2 aria-[current=true]:ring-vinaccia"
							>
								<Image
									src={img.url}
									alt=""
									fill
									sizes="150px"
									className="object-cover"
								/>
							</button>
						</li>
					))}
				</ul>
			)}
		</div>
	);
};

export default ProductGallery;
