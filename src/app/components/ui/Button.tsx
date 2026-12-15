import Link from "next/link";

const baseClassName =
	"inline-flex min-h-12 items-center justify-center rounded border px-6 py-2 text-center text-voce font-semibold leading-tight transition-[background-color,color,transform] duration-150 active:scale-[0.98] disabled:opacity-50";

const variantClassName = {
	filled: "border-vinaccia bg-vinaccia text-white hover:bg-vinaccia-scuro",
	outlined: "border-vinaccia text-vinaccia hover:bg-vinaccia hover:text-white",
	/** Contorno scuro, per il fondo grigio dell'apertura */
	ink: "border-inchiostro text-inchiostro hover:bg-inchiostro hover:text-white",
	/** Bianco, per il fondo vinaccia */
	light: "border-white bg-white text-vinaccia hover:bg-vinaccia-chiaro",
};

type Variant = keyof typeof variantClassName;

type Props = { variant?: Variant } & (
	| ({ href: string } & Omit<React.ComponentProps<typeof Link>, "className">)
	| ({ href?: undefined } & Omit<
			React.ButtonHTMLAttributes<HTMLButtonElement>,
			"className"
	  >)
);

/** Stile del bottone per i link che non possono essere <Link> (es. /checkout/). */
export const buttonClassName = (variant: Variant = "filled") =>
	`${baseClassName} ${variantClassName[variant]}`;

/**
 * Bottone: link se riceve `href` (in una nuova scheda se è un altro sito),
 * altrimenti <button>.
 */
const Button = ({ variant = "filled", ...props }: Props) => {
	const className = buttonClassName(variant);
	if (props.href !== undefined) {
		const external = /^https?:/.test(props.href)
			? { target: "_blank", rel: "noopener noreferrer" }
			: {};
		return <Link {...external} {...props} className={className} />;
	}
	const { type = "button", ...rest } = props;
	return <button type={type} {...rest} className={className} />;
};

export default Button;
