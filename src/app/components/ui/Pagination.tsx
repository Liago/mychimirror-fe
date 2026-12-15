import Link from "next/link";

import { getDict, localePath, type Locale } from "@/lib/i18n";

type Props = {
	/** URI della prima pagina, es. "/category/blog/" */
	baseUri: string;
	page: number;
	totalPages: number;
	lang: Locale;
};

const pageUri = (baseUri: string, page: number) =>
	page === 1 ? baseUri : `${baseUri}page/${page}/`;

/**
 * Numeri visibili: prima, corrente ±1, ultima, con "…" nei buchi.
 */
function visiblePages(page: number, totalPages: number): (number | "dots")[] {
	const pages = new Set([1, page - 1, page, page + 1, totalPages]);
	const sorted = [...pages]
		.filter((p) => p >= 1 && p <= totalPages)
		.sort((a, b) => a - b);
	const out: (number | "dots")[] = [];
	sorted.forEach((p, i) => {
		if (i > 0 && p - sorted[i - 1] > 1) out.push("dots");
		out.push(p);
	});
	return out;
}

const linkClassName =
	"flex h-12 min-w-12 items-center justify-center rounded px-3 transition-colors hover:bg-argento aria-[current=page]:bg-vinaccia aria-[current=page]:text-white";

const Pagination = ({ baseUri, page, totalPages, lang }: Props) => {
	if (totalPages <= 1) return null;
	const t = getDict(lang).archive;
	const href = (p: number) => localePath(lang, pageUri(baseUri, p));

	return (
		<nav
			aria-label={t.pagination}
			className="mt-16 flex flex-wrap items-center justify-center gap-1"
		>
			{page > 1 && (
				<Link
					href={href(page - 1)}
					aria-label={t.prevPage}
					className={linkClassName}
				>
					‹
				</Link>
			)}
			{visiblePages(page, totalPages).map((p, i) =>
				p === "dots" ? (
					<span key={`dots-${i}`} className="px-2 text-tenue">
						…
					</span>
				) : (
					<Link
						key={p}
						href={href(p)}
						aria-current={p === page ? "page" : undefined}
						className={linkClassName}
					>
						{p}
					</Link>
				)
			)}
			{page < totalPages && (
				<Link
					href={href(page + 1)}
					aria-label={t.nextPage}
					className={linkClassName}
				>
					›
				</Link>
			)}
		</nav>
	);
};

export default Pagination;
