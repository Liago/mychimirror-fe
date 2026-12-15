"use client";

import { useState } from "react";
import Link from "next/link";

import { useI18n } from "@/components/i18n/I18nProvider";
import BookCover from "@/components/ui/BookCover";
import StoreLinks from "@/components/ui/StoreLinks";
import type { Store } from "@/lib/books";

export type ShelfBook = {
	key: string;
	title: string;
	cover: string;
	/** "2026, 150 pagine, 12,99 €" */
	meta: string;
	plot: string;
	uri: string | null;
	stores: Store[];
	quote: { text: string; author?: string } | null;
};

/**
 * Scaffale dei libri: la copertina scelta si alza e sotto compaiono trama,
 * librerie e la frase di un lettore.
 */
const BookShelf = ({ books }: { books: ShelfBook[] }) => {
	const { t, href } = useI18n();
	const [selected, setSelected] = useState(books[0]?.key);
	const current = books.find((b) => b.key === selected) ?? books[0];
	if (!current) return null;

	return (
		<>
			{/* Margini negativi: su mobile lo scaffale scorre fino ai bordi dello schermo */}
			<ul className="-mx-5 mt-6 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pt-6 md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:mt-8 lg:snap-none lg:gap-7 lg:overflow-visible lg:px-0">
				{books.map((book, i) => {
					const active = book.key === current.key;
					return (
						<li
							key={book.key}
							className="w-[148px] shrink-0 snap-start lg:w-auto lg:max-w-[200px] lg:flex-1"
						>
							<button
								type="button"
								aria-pressed={active}
								aria-label={book.title}
								onClick={() => setSelected(book.key)}
								className={`block w-full transition-[transform,opacity] duration-[250ms] ease-uscita ${
									active ? "-translate-y-4" : "opacity-[0.82] hover:opacity-100"
								}`}
							>
								<BookCover src={book.cover} sizes="200px" priority={i === 0} />
							</button>
						</li>
					);
				})}
			</ul>

			<div className="mt-6 grid items-start gap-10 md:grid-cols-2 lg:gap-16">
				<div>
					<h3 lang="it" aria-live="polite" className="text-sottosezione">
						{current.title}
					</h3>
					<p className="mt-3 text-tenue-argento">{current.meta}</p>
					<p lang="it" className="mt-5">
						{current.plot}
					</p>
					{current.uri && (
						<p className="mt-3">
							<Link href={href(current.uri)} className="collegamento inline-block py-1.5">
								{t.books.fullDetails}
							</Link>
						</p>
					)}
				</div>
				<div>
					<StoreLinks stores={current.stores} label={t.books.buyOn} />
					{current.quote && (
						<figure className={current.stores.length ? "mt-10" : ""}>
							<blockquote lang="it" className="text-[1.75rem] leading-[1.3] lg:text-[2rem]">
								«{current.quote.text}»
							</blockquote>
							<figcaption className="mt-3 text-tenue-argento">
								{current.quote.author ?? t.books.readerQuote}
							</figcaption>
						</figure>
					)}
				</div>
			</div>
		</>
	);
};

export default BookShelf;
