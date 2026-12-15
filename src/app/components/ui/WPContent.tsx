type Props = {
	html: string;
	className?: string;
};

/**
 * HTML di post e pagine WordPress. Gli stili dei blocchi Gutenberg sono in
 * globals.css sotto `.wp-content`; i fogli di stile dentro il contenuto
 * (es. "p { text-align: justify }" in Privacy) varrebbero per tutto il sito
 * e vengono tolti.
 */
const WPContent = ({ html, className = "" }: Props) => {
	return (
		<div
			className={`wp-content ${className}`}
			dangerouslySetInnerHTML={{
				__html: html.replace(/<style\b[\s\S]*?<\/style>/gi, ""),
			}}
		/>
	);
};

export default WPContent;
