import type { Price, ProductImage } from "./shop";

// Parte del carrello usabile anche nei client component (lib/cart.ts è solo server)

/** Cookie leggibile dal browser presente quando esiste un carrello; il token resta httpOnly. */
export const CART_MARKER_COOKIE = "mcm_has_cart";

export type CartItem = {
	key: string;
	productId: number;
	name: string;
	uri: string;
	image: ProductImage | null;
	quantity: number;
	maxQuantity: number;
	price: Price;
	lineTotal: Price;
};

export type Cart = {
	items: CartItem[];
	itemsCount: number;
	subtotal: Price;
	total: Price;
	needsShipping: boolean;
};

export const EMPTY_CART: Cart = {
	items: [],
	itemsCount: 0,
	subtotal: { amount: 0, minorUnit: 2, symbol: "€" },
	total: { amount: 0, minorUnit: 2, symbol: "€" },
	needsShipping: false,
};

