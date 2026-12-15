import Link from "next/link";

import type { BookEntry } from "@/lib/books";
import { getDict, localePath, type Locale } from "@/lib/i18n";
import BookCover from "@/components/ui/BookCover";
import { formatPrice } from "@/utility/utils";

type Props = {
	books: BookEntry[];
	lang: Locale;
	/** "lg" nella pagina Libri; "sm" sotto la scheda di un libro */
	size?: "lg" | "sm";
};

/**
 * Copertine intere dei libri, con titolo, anno e prezzo. Va su fondo argento,
 * dove si vede il riflesso.
 */
const BookGrid = ({ books, lang, size = "lg" }: Props) => {
	const t = getDict(lang).books;
	const isLarge = size === "lg";
	const Title = isLarge ? "h2" : "h3";

	return (
		<ul
			className={`grid grid-cols-2 gap-x-5 gap-y-10 md:gap-x-10 ${
				isLarge ? "md:grid-cols-3 lg:gap-x-20 lg:gap-y-14" : "md:grid-cols-5 lg:gap-x-8"
			}`}
		>
			{books
				.filter((book) => book.uri)
				.map((book, i) => (
					<li key={book.key} className="group relative">
						<BookCover
							src={book.cover}
							alt={t.coverOf(book.title)}
							sizes={
								isLarge
									? "(min-width: 1024px) 330px, (min-width: 768px) 33vw, 50vw"
									: "(min-width: 768px) 200px, 50vw"
							}
							priority={isLarge && i < 3}
						/>
						<Title
							lang="it"
							className={isLarge ? "text-scheda" : "text-[1.5rem] leading-[1.15]"}
						>
							<Link
								href={localePath(lang, book.uri as string)}
								className="decoration-1 underline-offset-[5px] after:absolute after:inset-0 group-hover:underline"
							>
								{book.title}
							</Link>
						</Title>
						<p className="mt-2 text-nota text-tenue-argento">
							{[book.year, book.product && formatPrice(book.product.price)]
								.filter(Boolean)
								.join(", ")}
						</p>
					</li>
				))}
		</ul>
	);
};

export default BookGrid;
