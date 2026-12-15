/**
 * 404 minimo per i file cercati dai bot (vedi botProbes in next.config.js):
 * la CDN lo tiene in cache, quindi la funzione parte una volta per indirizzo.
 */
export function GET() {
	return new Response("Not found", {
		status: 404,
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			"Cache-Control": "public, max-age=0, s-maxage=2592000",
		},
	});
}
