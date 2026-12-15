import { getDict, type Locale } from "@/lib/i18n";
import type { Product } from "@/lib/shop";
import ProductCard from "./ProductCard";

type Props = {
	products: Product[];
	lang: Locale;
	/** Griglia in cima alla pagina: carica subito le prime immagini */
	priority?: boolean;
};

const ProductGrid = ({ products, lang, priority = false }: Props) => {
	if (!products.length) {
		return <p>{getDict(lang).shop.noProducts}</p>;
	}
	return (
		<ul className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 md:grid-cols-3">
			{products.map((product, i) => (
				<ProductCard
					key={product.id}
					product={product}
					lang={lang}
					priority={priority && i < 3}
				/>
			))}
		</ul>
	);
};

export default ProductGrid;
