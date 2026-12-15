import { timingSafeEqual } from "node:crypto";

// 7 giorni: i contenuti WordPress vengono aggiornati subito dalla revalidazione
// on-demand (/api/revalidate), il tempo serve solo come rete di sicurezza. Con 24 ore
// i crawler facevano rigenerare ogni giorno centinaia di articoli identici
const DEFAULT_REVALIDATE = 604800;

/**
 * Fa scadere fra 10 minuti la pagina in corso di generazione: da chiamare quando
 * esce incompleta per un errore di WordPress, per non tenerla così per giorni.
 * La durata di una pagina è la più breve tra quelle delle sue fetch: ne basta una
 * senza rete (URL data:) con la durata voluta.
 */
export async function retrySoon() {
	await fetch("data:,", { next: { revalidate: 600 } }).catch(() => {});
}

/** Confronto di segreti a tempo costante. */
export function secretsMatch(received: string | null | undefined, expected: string | undefined) {
	if (!expected || !received) return false;
	const a = Buffer.from(received);
	const b = Buffer.from(expected);
	return a.length === b.length && timingSafeEqual(a, b);
}

export type FetchOptions = {
	tags?: string[];
	revalidate?: number | false;
	/** Accetta i dati parziali anche se la risposta GraphQL contiene errori */
	tolerateErrors?: boolean;
};

type GraphQLResponse<T> = {
	data?: T;
	errors?: { message: string }[];
};

/**
 * Client GraphQL per WordPress basato su fetch nativo, così le risposte
 * entrano nella Data Cache di Next e si possono invalidare per tag.
 * Tutte le risposte hanno il tag "wordpress" oltre a quelli passati.
 */
export async function fetchGraphQL<T>(
	query: string,
	variables?: Record<string, unknown>,
	options: FetchOptions = {}
): Promise<T> {
	const endpoint = process.env.NEXT_PUBLIC_WORDPRESS_API_URL;
	if (!endpoint) {
		throw new Error(
			"NEXT_PUBLIC_WORDPRESS_API_URL environment variable is not defined"
		);
	}

	const { tags = [], revalidate = DEFAULT_REVALIDATE, tolerateErrors = false } = options;

	const res = await fetch(endpoint, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ query, variables }),
		next: { tags: ["wordpress", ...tags], revalidate },
	});

	if (!res.ok) {
		throw new Error(`WordPress GraphQL HTTP ${res.status}`);
	}

	const json: GraphQLResponse<T> = await res.json();
	if (json.errors?.length && !(tolerateErrors && json.data)) {
		throw new Error(json.errors[0].message);
	}
	if (!json.data) {
		throw new Error("WordPress GraphQL: risposta senza dati");
	}
	return json.data;
}

/**
 * Esegue una mutation GraphQL senza cache.
 */
export async function mutateGraphQL<T>(
	mutation: string,
	variables?: Record<string, unknown>
): Promise<T> {
	return fetchGraphQL<T>(mutation, variables, { revalidate: 0 });
}

export type RESTPage<T> = {
	data: T;
	total: number;
	totalPages: number;
};

/**
 * GET sulla REST API di WordPress (`/wp-json/...`). La usiamo dove GraphQL
 * non basta, cioè per le liste paginate: WPGraphQL non supporta l'offset,
 * la REST sì e restituisce anche il numero di pagine.
 */
export async function fetchREST<T>(
	path: string,
	params: Record<string, string | number> = {},
	options: FetchOptions = {}
): Promise<RESTPage<T>> {
	const endpoint = process.env.NEXT_PUBLIC_WORDPRESS_API_URL;
	if (!endpoint) {
		throw new Error(
			"NEXT_PUBLIC_WORDPRESS_API_URL environment variable is not defined"
		);
	}

	const url = new URL(`/wp-json${path}`, endpoint);
	for (const [key, value] of Object.entries(params)) {
		url.searchParams.set(key, String(value));
	}
	// WP REST Cache servirebbe risposte vecchie subito dopo un salvataggio e la
	// revalidazione le terrebbe per 24 ore: la cache la gestisce già Next
	url.searchParams.set("skip_cache", "1");

	const { tags = [], revalidate = DEFAULT_REVALIDATE } = options;

	const res = await fetch(url, {
		next: { tags: ["wordpress", ...tags], revalidate },
	});

	if (!res.ok) {
		throw new Error(`WordPress REST HTTP ${res.status} (${path})`);
	}

	return {
		data: await res.json(),
		total: Number(res.headers.get("X-WP-Total") ?? 0),
		totalPages: Number(res.headers.get("X-WP-TotalPages") ?? 0),
	};
}

/**
 * GET di un endpoint JSON custom (es. /API/*.php) con cache e tag.
 */
export async function fetchJSON<T>(
	url: string | undefined,
	envName: string,
	options: FetchOptions = {}
): Promise<T> {
	if (!url) {
		throw new Error(`${envName} environment variable is not defined`);
	}

	const { tags = [], revalidate = DEFAULT_REVALIDATE } = options;

	const res = await fetch(url, {
		next: { tags: ["wordpress", ...tags], revalidate },
	});

	if (!res.ok) {
		const errorData = await res.json().catch(() => ({}));
		const errorMessage = errorData.message || "Failed to fetch data";
		throw new Error(errorMessage);
	}

	return res.json();
}

/**
 * Per i dati secondari di una pagina (recensioni, correlati...): se WordPress
 * non risponde (es. 429 dal proxy di Aruba) la pagina esce comunque, senza quella parte.
 */
export async function orFallback<T>(promise: Promise<T>, fallback: T): Promise<T> {
	try {
		return await promise;
	} catch (err) {
		console.error(err);
		await retrySoon();
		return fallback;
	}
}
