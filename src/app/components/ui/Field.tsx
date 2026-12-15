import { useId } from "react";

type Common = {
	label: string;
	/** Messaggio d'errore mostrato sotto il campo */
	error?: string;
	/** Aggiunto all'etichetta, es. "facoltativo" */
	hint?: string;
};

type Props = Common &
	(
		| ({ multiline: true } & React.ComponentProps<"textarea">)
		| ({ multiline?: false } & React.ComponentProps<"input">)
	);

/**
 * Campo di un form: etichetta sempre visibile ed errore collegato al campo.
 */
const Field = ({ label, error, hint, ...props }: Props) => {
	const id = useId();
	const errorId = `${id}-error`;
	const shared = {
		id,
		"aria-invalid": error ? true : undefined,
		"aria-describedby": error ? errorId : undefined,
		className: `block w-full rounded border bg-white px-4 py-3 text-testo text-inchiostro ${
			error ? "border-errore ring-1 ring-errore" : "border-bordo"
		}`,
	};

	let control: React.ReactNode;
	if (props.multiline) {
		const { multiline: _, ...rest } = props;
		control = <textarea rows={5} {...rest} {...shared} />;
	} else {
		const { multiline: _, ...rest } = props;
		control = <input type="text" {...rest} {...shared} />;
	}

	return (
		<div>
			<label htmlFor={id} className="mb-2 block font-semibold">
				{label}
				{hint && <span className="font-medium text-tenue"> ({hint})</span>}
			</label>
			{control}
			{error && (
				<p id={errorId} className="mt-2 text-nota text-errore">
					{error}
				</p>
			)}
		</div>
	);
};

export default Field;
