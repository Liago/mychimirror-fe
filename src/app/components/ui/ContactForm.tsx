"use client";

import { useRef, useState, useTransition } from "react";
import Script from "next/script";

import { useI18n } from "@/components/i18n/I18nProvider";
import { submitContactAction } from "@/lib/actions";
import Button from "./Button";
import Field from "./Field";
import FormFeedback, { type Feedback } from "./FormFeedback";

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

type Grecaptcha = {
	ready: (cb: () => void) => void;
	execute: (key: string, opts: { action: string }) => Promise<string>;
};

/** Token reCAPTCHA v3 richiesto da Contact Form 7, se configurato. */
async function getRecaptchaToken(): Promise<string | undefined> {
	const grecaptcha = (window as unknown as { grecaptcha?: Grecaptcha }).grecaptcha;
	if (!RECAPTCHA_SITE_KEY || !grecaptcha) return undefined;
	await new Promise<void>((resolve) => grecaptcha.ready(resolve));
	return grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: "contactform" });
}

type Props = {
	/** Testo messo in testa al messaggio (es. il motivo della richiesta) */
	subject?: string;
	messageLabel?: string;
	/** Il messaggio si può lasciare vuoto */
	messageOptional?: boolean;
	submitLabel?: string;
	sentMessage?: string;
};

const ContactForm = ({
	subject,
	messageLabel,
	messageOptional = false,
	submitLabel,
	sentMessage,
}: Props) => {
	const { t } = useI18n();
	const [email, setEmail] = useState("");
	const [name, setName] = useState("");
	const [message, setMessage] = useState("");
	const [pending, startTransition] = useTransition();
	const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
	const [feedback, setFeedback] = useState<Feedback>(null);

	const formRef = useRef<HTMLFormElement>(null);

	const validate = () => {
		const errors: Record<string, string> = {};
		if (!name.trim()) errors["your-name"] = t.contact.missingName;
		if (!email.trim()) errors["your-email"] = t.contact.missingEmail;
		else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()))
			errors["your-email"] = t.contact.invalidEmail;
		if (!messageOptional && !message.trim()) errors["your-message"] = t.contact.missingMessage;
		return errors;
	};

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setFeedback(null);
		const errors = validate();
		setFieldErrors(errors);
		const firstInvalid = ["your-name", "your-email", "your-message"].find((f) => errors[f]);
		if (firstInvalid) {
			(formRef.current?.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus();
			return;
		}
		startTransition(async () => {
			const recaptchaToken = await getRecaptchaToken().catch(() => undefined);
			const result = await submitContactAction({
				email,
				name,
				message: subject ? `${subject}\n\n${message}`.trim() : message,
				recaptchaToken,
			});
			if (result.ok) {
				setFeedback({ type: "success", message: sentMessage ?? t.contact.sent });
				setEmail("");
				setName("");
				setMessage("");
			} else {
				// I messaggi di Contact Form 7 sono nella lingua del modulo: usiamo i nostri
				setFieldErrors(
					Object.fromEntries(
						Object.keys(result.fieldErrors ?? {}).map((key) => [
							key,
							t.common.fieldError,
						])
					)
				);
				setFeedback({ type: "error", message: t.common.formError });
			}
		});
	};

	return (
		<>
			{RECAPTCHA_SITE_KEY && (
				<Script
					src={`https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`}
					strategy="afterInteractive"
				/>
			)}
			<form ref={formRef} onSubmit={handleSubmit} noValidate className="grid gap-6">
				<Field
					label={t.contact.name}
					name="your-name"
					required
					autoComplete="name"
					value={name}
					onChange={(e) => setName(e.target.value)}
					error={fieldErrors["your-name"]}
				/>
				<Field
					label={t.contact.email}
					type="email"
					name="your-email"
					required
					autoComplete="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					error={fieldErrors["your-email"]}
				/>
				<Field
					multiline
					label={messageLabel ?? t.contact.message}
					hint={messageOptional ? t.common.optional : undefined}
					name="your-message"
					rows={6}
					required={!messageOptional}
					value={message}
					onChange={(e) => setMessage(e.target.value)}
					error={fieldErrors["your-message"]}
				/>
				<FormFeedback feedback={feedback} />
				<div>
					<Button type="submit" disabled={pending}>
						{pending ? t.contact.sending : (submitLabel ?? t.contact.send)}
					</Button>
				</div>
			</form>
		</>
	);
};

export default ContactForm;
