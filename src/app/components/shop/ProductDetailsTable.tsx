type Props = {
	details: { label: string; value: string }[];
};

/**
 * Elenco "Dettagli": editore, pagine, ISBN di un libro o peso e misure di un prodotto.
 */
const ProductDetailsTable = ({ details }: Props) => (
	<dl className="mt-5 grid grid-cols-[minmax(96px,auto)_minmax(0,1fr)] gap-x-6 gap-y-2.5">
		{details.map((d) => (
			<div key={d.label} className="contents">
				<dt className="text-tenue">{d.label}</dt>
				<dd>{d.value}</dd>
			</div>
		))}
	</dl>
);

export default ProductDetailsTable;
