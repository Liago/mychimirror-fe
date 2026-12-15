import { Cormorant_Garamond } from "next/font/google";

export const garamond = Cormorant_Garamond({
	weight: ["500", "600", "700"],
	style: ["normal", "italic"],
	subsets: ["latin"],
	display: "swap",
	variable: "--font-garamond",
});
