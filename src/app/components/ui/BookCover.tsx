import Image from "next/image";

type Props = {
	src: string;
	/** Vuoto se il titolo è già scritto accanto */
	alt?: string;
	sizes: string;
	priority?: boolean;
};

/**
 * Copertina piatta (2:3) con il suo riflesso, come appoggiata su uno specchio.
 */
const BookCover = ({ src, alt = "", sizes, priority = false }: Props) => {
	if (!src) return <div className="aspect-[2/3] w-full bg-filetto" />;
	return (
		<>
			<span className="relative block aspect-[2/3] w-full">
				<Image src={src} alt={alt} fill sizes={sizes} preload={priority} className="object-cover" />
			</span>
			<span aria-hidden="true" className="riflesso block">
				<span className="relative block aspect-[2/3] w-full -scale-y-100">
					<Image src={src} alt="" fill sizes={sizes} className="object-cover" />
				</span>
			</span>
		</>
	);
};

export default BookCover;
