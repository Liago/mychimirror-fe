type Props = {
	/** Può contenere entità HTML di WordPress */
	title: string;
	lead?: string;
	className?: string;
};

/**
 * Titolo di pagina con frase introduttiva facoltativa. Va dentro <main>.
 */
const PageTitle = ({ title, lead, className = "pb-12 pt-12 lg:pb-16 lg:pt-20" }: Props) => (
	<div className={`max-w-[760px] ${className}`}>
		<h1 className="break-words text-titolo" dangerouslySetInnerHTML={{ __html: title }} />
		{lead && <p className="mt-5 text-guida">{lead}</p>}
	</div>
);

export default PageTitle;
