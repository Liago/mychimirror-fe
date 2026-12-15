import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";
import aspectRatio from "@tailwindcss/aspect-ratio";

const config: Config = {
	content: ["./src/app/**/*.{js,ts,jsx,tsx,mdx}"],
	theme: {
		extend: {
			fontFamily: {
				// Un solo carattere in tutto il sito (pesi 500, 600, 700)
				garamond: ["var(--font-garamond)", ...defaultTheme.fontFamily.serif],
			},
			colors: {
				// Colori istituzionali
				vinaccia: { DEFAULT: "#6A0021", scuro: "#4C0018", chiaro: "#F3DDE2" },
				cipria: "#ECD2B8",
				argento: "#E4E3E6",
				// Testo
				inchiostro: "#231A1E",
				tenue: { DEFAULT: "#5E5358", argento: "#4F454A" },
				// Supporto
				parete: "#B4B2AE",
				filetto: "#D2CFD3",
				bordo: "#85797F",
				errore: "#A3122F",
			},
			fontSize: {
				// Il Garamond è piccolo a parità di corpo: il minimo è "nota" (18-19px)
				nota: ["1.1875rem", { lineHeight: "1.45" }],
				voce: ["1.25rem", { lineHeight: "1.4" }],
				testo: ["1.375rem", { lineHeight: "1.45" }],
				guida: ["1.5rem", { lineHeight: "1.5" }],
				scheda: ["clamp(1.75rem, 1.6rem + 0.6vw, 2rem)", { lineHeight: "1.15" }],
				citazione: ["clamp(1.75rem, 1.4rem + 1.3vw, 2.375rem)", { lineHeight: "1.25" }],
				sottosezione: ["clamp(2.125rem, 1.8rem + 1.3vw, 2.875rem)", { lineHeight: "1.1" }],
				sezione: ["clamp(2.375rem, 1.95rem + 1.9vw, 3.5rem)", { lineHeight: "1.1" }],
				titolo: ["clamp(2.75rem, 2.1rem + 2.8vw, 4.5rem)", { lineHeight: "1.05", letterSpacing: "-0.01em" }],
			},
			transitionTimingFunction: {
				uscita: "cubic-bezier(0.16, 1, 0.3, 1)",
			},
		},
	},
	plugins: [aspectRatio],
};
export default config;
