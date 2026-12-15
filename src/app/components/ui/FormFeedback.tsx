export type Feedback = { type: "success" | "error"; message: string } | null;

/** Esito dell'invio di un form, annunciato dagli screen reader. */
const FormFeedback = ({ feedback }: { feedback: Feedback }) => (
	<div role="status">
		{feedback && (
			<p className={`font-semibold ${feedback.type === "error" ? "text-errore" : ""}`}>
				{feedback.message}
			</p>
		)}
	</div>
);

export default FormFeedback;
