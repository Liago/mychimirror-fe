"use client";

import { useI18n } from "@/components/i18n/I18nProvider";

type Props = {
	value: number;
	max: number;
	onChange: (value: number) => void;
	disabled?: boolean;
	label: string;
};

const buttonClassName =
	"flex h-12 w-12 items-center justify-center text-[1.5rem] leading-none transition-colors hover:bg-argento disabled:opacity-40";

/**
 * Selettore quantità con − e +.
 */
const QuantityInput = ({ value, max, onChange, disabled = false, label }: Props) => {
	const { t } = useI18n();
	const set = (n: number) => onChange(Math.min(max, Math.max(1, n)));

	return (
		<div className="inline-flex rounded border border-bordo">
			<button
				type="button"
				onClick={() => set(value - 1)}
				disabled={disabled || value <= 1}
				aria-label={t.shop.decrease}
				className={buttonClassName}
			>
				−
			</button>
			<input
				type="number"
				min={1}
				max={max}
				value={value}
				disabled={disabled}
				aria-label={label}
				onChange={(e) => set(Number(e.target.value) || 1)}
				className="h-12 w-12 appearance-none bg-transparent text-center font-semibold [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
			/>
			<button
				type="button"
				onClick={() => set(value + 1)}
				disabled={disabled || value >= max}
				aria-label={t.shop.increase}
				className={buttonClassName}
			>
				+
			</button>
		</div>
	);
};

export default QuantityInput;
