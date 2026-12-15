import type { Store } from "@/lib/books";
import Button from "./Button";

type Props = {
	stores: Store[];
	/** "Compralo su" */
	label: string;
	/** Nota sotto i bottoni */
	note?: string;
};

/**
 * Librerie online dove comprare un libro.
 */
const StoreLinks = ({ stores, label, note }: Props) => {
	if (!stores.length) return null;
	return (
		<div>
			<p className="font-bold">{label}</p>
			<ul className="mt-3 flex flex-wrap gap-3">
				{stores.map((store) => (
					<li key={store.name}>
						<Button href={store.url}>{store.name}</Button>
					</li>
				))}
			</ul>
			{note && <p className="mt-4 text-nota text-tenue-argento">{note}</p>}
		</div>
	);
};

export default StoreLinks;
