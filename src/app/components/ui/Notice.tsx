/** Avviso nel testo, es. "pagina disponibile solo in italiano". */
const Notice = ({ children }: { children: React.ReactNode }) => (
	<p className="mb-10 rounded bg-argento px-5 py-4">{children}</p>
);

export default Notice;
