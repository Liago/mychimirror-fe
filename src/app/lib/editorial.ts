/**
 * Contenuti scritti a mano nella home Elementor del vecchio sito, che non
 * esistono in nessuna API di WordPress. Per cambiarli si modifica questo file.
 */

const UPLOADS = "https://www.mychicmirror.com/wp-content/uploads";

export const featuredVideo = {
	youtubeId: "iDyM0mtqC28",
	title: "Pillole emotive",
};

export const PRESS_URI = "/portfolio-item/press/";

export type PressQuote = {
	date: string;
	title: string;
	source: string;
	excerpt: string;
	href: string;
};

/** Citazioni della stampa nella scheda di alcuni libri, per id del libro nel DB. */
export const bookPressQuotes: Record<number, PressQuote> = {
	1: {
		date: "maggio 2022",
		title: "I racconti di Fragola",
		source: "Ornella Donna per sololibri.net",
		excerpt:
			"Rossini, 2021 – Un racconto di vita di una giovane donna dai capelli ramati e dal viso cosparso di lentiggini, che a fatica si fa strada e raggiunge con coraggio i propri obiettivi. Un esempio da seguire?",
		href: "https://www.sololibri.net/I-racconti-di-Fragola-Sammarini.html",
	},
	4: {
		date: "settembre 2023",
		title: "Sognavo una corazza con le ali",
		source: "Ornella Donna per sololibri.net",
		excerpt:
			"Rossini, 2023 – Un romanzo che emoziona, con una donna protagonista, che incanta il lettore. Fragola è una giovane donna, dai bellissimi capelli ramati, che abita a Parigi e sa affrontare la vita con saggezza.",
		href: "https://www.sololibri.net/Sognavo-una-corazza-con-le-ali.html",
	},
	5: {
		date: "novembre 2024",
		title: "Un biglietto di solo ritorno",
		source: "Ornella Donna per sololibri.net",
		excerpt:
			"Rossini, 2024 – Le nuove avventure di Fragola, incastrata fra un nuovo amore dai lunghi tempi di attesa e una vecchia, immensa passione che non sembra del tutto cancellata. A risolvere questo doppio nodo potrebbe essere utile, forse, un biglietto di “solo ritorno”?",
		href: "https://www.sololibri.net/Biglietto-di-solo-ritorno-Cristiana-Sammarini.html",
	},
};

/** Citazione nella sezione stampa della home. */
export const featuredQuote = {
	text: "Un romanzo che emoziona, con una donna protagonista, che incanta il lettore.",
	author: "Ornella Donna, Sololibri",
	book: "Sognavo una corazza con le ali",
	href: bookPressQuotes[4].href,
};

type ReaderQuote = { text: string; author?: string };

/**
 * Frasi scelte dalle recensioni dei lettori, per id del libro nel DB: compaiono in
 * home accanto al libro. Per un libro che non è qui si usa la sua prima recensione.
 */
export const readerQuotes: Record<number, ReaderQuote> = {
	1: {
		text: "Godibilissimo, leggero e fresco come una coppa di fragole appena colte.",
		author: "Emiliano Molinari",
	},
	2: { text: "Da tenere sul comodino e leggerle… a pillole!", author: "Andrea" },
	4: {
		text: "La storia di Fragola continua dal precedente libro e riempie ancora di più cuore e anima.",
		author: "Nicoletta",
	},
	5: { text: "Una scorrevole lezione di vita.", author: "Sofia" },
	6: {
		text: "Stamattina ho finito il libro.. che bello poter avere la visione di quello che è successo prima a Tommaso.",
		author: "Nicoletta",
	},
	7: {
		text: "Sono felice che sia arrivato prima dell’uscita ufficiale, l’ho letto tutto d’un fiato tre volte consecutive.",
	},
};

/** Editori e librerie, nel piè di pagina. */
export const retailers = [
	{ name: "Santelli", href: "https://santellionline.it/" },
	{ name: "Rossini Editore", href: "https://www.rossinieditore.com/" },
	{ name: "laFeltrinelli", href: "https://www.lafeltrinelli.it/" },
	{ name: "IBS", href: "https://ibs.it/" },
	{ name: "Mondadori Store", href: "https://www.mondadoristore.it/" },
	{ name: "Sololibri", href: "https://www.sololibri.net/" },
];

/** Pagina /portfolio-item/press/ (tipo di contenuto del tema, non esposto dalle API). */
export const pressPage = {
	subject: "Pillole Emotive",
	description: "Da “Il Corriere di Romagna” e “Il Resto del Carlino”",
	date: "2022-10-16",
	images: [
		{ url: `${UPLOADS}/IMG_1135-scaled.jpeg`, width: 2560, height: 1192 },
		{ url: `${UPLOADS}/IMG_0311.jpg`, width: 2000, height: 1620 },
		{ url: `${UPLOADS}/IMG_0312.jpg`, width: 1425, height: 1900 },
	],
};
