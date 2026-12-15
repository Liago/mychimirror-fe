/** @type {import('next').NextConfig} */

// Indicizzazione permessa solo sul dominio vero (da attivare al go-live):
// su staging e anteprime ogni risposta ha X-Robots-Tag: noindex
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true'

// Dal go-live WordPress sta su cms.: gli URL storici dei suoi file e delle sue API
// (presenti nei contenuti e usati da altri client) continuano a funzionare su www
const wordpressOrigin = new URL(
    process.env.NEXT_PUBLIC_WORDPRESS_SITE_URL || 'https://www.mychicmirror.com'
).origin
const wordpressMoved = wordpressOrigin !== 'https://www.mychicmirror.com'
// Next ignora maiuscole e minuscole: /API/ deve restare limitato ai file .php
// per non catturare le route /api/ dell'app
const wordpressRewrites = [
    { source: '/wp-content/:path*', destination: `${wordpressOrigin}/wp-content/:path*` },
    { source: '/wp-json/:path*', destination: `${wordpressOrigin}/wp-json/:path*` },
    { source: '/wc-api/:path*', destination: `${wordpressOrigin}/wc-api/:path*` },
    { source: '/API/:file(.+\\.php)', destination: `${wordpressOrigin}/API/:file` },
]

// Multilingua: le route stanno sotto /[lang]/. L'italiano resta sugli URL storici senza
// prefisso (riscritti internamente su /it/...), l'inglese è sotto /en/.
// Sono regole di instradamento e non un proxy.ts apposta: il proxy è una funzione che
// parte a ogni richiesta, anche per le pagine in cache, e da solo consumava più di metà
// della Fluid Active CPU del piano Hobby. Queste le esegue la CDN, senza funzioni.
// Esclusi: lingue già nel percorso, API, asset, route fuori da [lang], WordPress, file con estensione
const localizedPath =
    '/:path((?!(?:it|en)(?:/|$)|api/|_next/|_vercel/|\\.well-known/|wp-content/|wp-json/|wc-api/|wp-admin/|API/|feed/?$|checkout/?$|my-account/?$|.*\\.[a-zA-Z0-9]+$).+)'

// Lingua: vale la scelta salvata nel cookie, altrimenti la prima di Accept-Language.
// Senza una preferenza (motori di ricerca, client con "*") si resta sull'italiano.
const LANG_COOKIE = 'mcm_lang'
const prefersEnglish = [
    { has: [{ type: 'cookie', key: LANG_COOKIE, value: 'en' }], missing: [] },
    {
        has: [{ type: 'header', key: 'accept-language' }],
        missing: [
            { type: 'cookie', key: LANG_COOKIE, value: '(?:it|en)' },
            { type: 'header', key: 'accept-language', value: '\\s*(?:[iI][tT]|\\*|,|;).*' },
        ],
    },
]
// I link brevi di WordPress (/?p=123) non vanno toccati: li gestiscono i rewrite
const notShortlink = [
    { type: 'query', key: 'p' },
    { type: 'query', key: 'page_id' },
]
const languageRedirects = [
    // /it/... non deve esistere come URL pubblico
    { source: '/it/:path*/', destination: '/:path*/', statusCode: 308 },
    ...prefersEnglish.flatMap(({ has, missing }) => [
        { source: '/', has, missing: [...missing, ...notShortlink], destination: '/en/', statusCode: 307 },
        { source: localizedPath, has, missing, destination: '/en/:path', statusCode: 307 },
    ]),
]

// File che cercano i bot (/xmlrpc.php, /.env...): senza questa regola ognuno faceva
// generare una pagina 404 completa. Va dopo i rewrite di WordPress (/API/*.php)
const botProbes = '/:path(.*\\.(?:php\\d?|env[^/]*|git(?:/.*)?|sql|bak|old|ini|ya?ml|aspx?|jsp|cgi|zip|rar|gz|tar|tgz))'

// Link rotti nelle pagine dei Racconti di Fragola: portano al capitolo vero
const fragola = '/category/books/i-racconti-di-fragola'
const chapterRedirects = [
    ['/i-racconti-di-fragola-capitolo-1/', `${fragola}/01-capitolo-uno/`],
    ['/i-racconti-di-fragola-capitolo-ii/', `${fragola}/02-capitolo-due/`],
    ['/i-racconti-di-fragola-capitolo-iii/', `${fragola}/03-capitolo-tre/`],
    ['/i-racconti-di-fragola-capitolo-iv/', `${fragola}/04-capitolo-quattro/`],
    ['/i-racconti-di-fragola-capitolo-v/', `${fragola}/05-capitolo-cinque/`],
    [`${fragola}/0-epilogo/`, `${fragola}/06-epilogo/`],
].flatMap(([source, destination]) => [
    { source, destination, statusCode: 301 },
    { source: `/en${source}`, destination: `/en${destination}`, statusCode: 301 },
])

const nextConfig = {
    // Gli URL di WordPress finiscono tutti con "/": restano identici per la SEO
    trailingSlash: true,
    // C'è un package-lock.json in /Users/.../Projects: la root del progetto è questa cartella
    turbopack: { root: __dirname },
    async headers() {
        const headers = [
            { key: 'X-Content-Type-Options', value: 'nosniff' },
            { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
            { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ]
        if (!allowIndexing) {
            headers.push({ key: 'X-Robots-Tag', value: 'noindex, nofollow' })
        }
        return [
            { source: '/:path*', headers },
            // Gli indirizzi vercel.app non vanno indicizzati nemmeno dopo il go-live
            {
                source: '/:path*',
                has: [{ type: 'host', value: '.*\\.vercel\\.app' }],
                headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
            },
        ]
    },
    async redirects() {
        return [
            // Doppione di /contacts/ (la pagina nel menu)
            { source: '/contatti/', destination: '/contacts/', statusCode: 301 },
            { source: '/en/contatti/', destination: '/en/contacts/', statusCode: 301 },
            // Vecchio link "elimina account" dato a Google Play (Sicurezza dei dati)
            // e alias inglese: portano alla pagina dedicata dell'app MyChicMirror2
            { source: '/contact/', destination: '/elimina-account/', statusCode: 301 },
            { source: '/en/contact/', destination: '/en/elimina-account/', statusCode: 301 },
            { source: '/delete-account/', destination: '/elimina-account/', statusCode: 301 },
            { source: '/en/delete-account/', destination: '/en/elimina-account/', statusCode: 301 },
            ...chapterRedirects,
            // Archivi del portfolio del tema: l'unica voce è la rassegna stampa
            { source: '/portfolio-item/', destination: '/portfolio-item/press/', statusCode: 301 },
            { source: '/portfolio-category/press/', destination: '/portfolio-item/press/', statusCode: 301 },
            // Archivi WordPress senza una pagina equivalente: portano al blog
            // /2019/ è un articolo, non un archivio
            { source: '/:year((?!2019)\\d{4})/', destination: '/blog/', statusCode: 301 },
            { source: '/:year(\\d{4})/:month(\\d{2})/', destination: '/blog/', statusCode: 301 },
            { source: '/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})/', destination: '/blog/', statusCode: 301 },
            { source: '/author/:name/', destination: '/blog/', statusCode: 301 },
            { source: '/page/:n(\\d+)/', destination: '/blog/', statusCode: 301 },
            { source: '/blog/page/:n(\\d+)/', destination: '/blog/', statusCode: 301 },
            // Sitemap di Yoast (registrate in Search Console) -> sitemap di Next
            { source: '/sitemap_index.xml', destination: '/sitemap.xml', statusCode: 301 },
            { source: '/:type([a-z_-]+)-sitemap.xml', destination: '/sitemap.xml', statusCode: 301 },
            // Accesso al pannello di WordPress
            ...(wordpressMoved
                ? [
                      { source: '/wp-admin/:path*', destination: `${wordpressOrigin}/wp-admin/:path*`, statusCode: 302 },
                      { source: '/wp-login.php', destination: `${wordpressOrigin}/wp-login.php`, statusCode: 302 },
                  ]
                : []),
            // Per ultimi: i redirect qui sopra hanno la precedenza
            ...languageRedirects,
        ]
    },
    async rewrites() {
        return {
            beforeFiles: [
                // Link brevi di WordPress
                { source: '/', has: [{ type: 'query', key: 'p', value: '\\d+' }], destination: '/api/shortlink/' },
                { source: '/', has: [{ type: 'query', key: 'page_id', value: '\\d+' }], destination: '/api/shortlink/' },
                ...(wordpressMoved ? wordpressRewrites : []),
                { source: botProbes, destination: '/api/not-found/' },
                // Italiano: URL storico -> /it/...
                { source: '/', destination: '/it/' },
                { source: localizedPath, destination: '/it/:path' },
            ],
            afterFiles: [{ source: '/favicon.ico', destination: '/icon.png' }],
            fallback: [],
        }
    },
    images: {
        // Le immagini di WordPress passano dalla CDN di Jetpack, non da Vercel: vedi il file
        loader: 'custom',
        loaderFile: './src/app/lib/imageLoader.ts',
        // Vercel conta ogni trasformazione (combinazione url + larghezza + formato) e la rifà
        // quando scade la cache. Le immagini di WordPress non mandano Cache-Control, quindi
        // valeva il default di Next (4 ore): ogni immagine visitata (anche dai crawler) veniva
        // ritrasformata più volte al giorno. Un file in /wp-content/uploads/ non cambia senza
        // cambiare nome: 31 giorni.
        minimumCacheTTL: 2678400,
        // Meno larghezze = meno varianti per immagine. Coprono le misure usate nei `sizes`
        // (150-600px, 1120px, 100vw) anche a densità 2x; niente 2048/3840, inutili qui.
        deviceSizes: [640, 828, 1080, 1920],
        imageSizes: [160, 384],
        remotePatterns: [
          // Copertina del video in home
          { protocol: 'https', hostname: 'i.ytimg.com', port: '', pathname: '/vi/**' },
          { protocol: 'https', hostname: 'cms.mychicmirror.com', port: '', pathname: '/wp-content/uploads/**' },
          { protocol: 'https', hostname: 'cms.mychicmirror.com', port: '', pathname: '/assets/**' },
          {
            protocol: 'https',
            hostname: 'www.mychicmirror.com',
            port: '',
            pathname: '/wp-content/uploads/**',
          },
          {
            protocol: 'https',
            hostname: 'www.mychicmirror.com',
            port: '',
            pathname: '/assets/**',
          },
        ],
      },
}

module.exports = nextConfig
