import type { CSSProperties } from "react";

type TapeSize = "sm" | "lg";
type TapeTone = "amber" | "neutral";

type ConstructionTapeProps = {
	label: string;
	size?: TapeSize;
	tone?: TapeTone;
	className?: string;
};

const MIN_COPY_CHARS = 280;

const SIZES: Record<TapeSize, { height: string; stripe: string; text: string; charTime: number }> = {
	sm: { height: "h-8 md:h-10", stripe: "h-1", text: "text-[10px] md:text-[11px]", charTime: 0.55 },
	lg: { height: "h-12 md:h-16", stripe: "h-1.5", text: "text-xs md:text-[13px]", charTime: 0.6 },
};

const TONES: Record<TapeTone, { band: string; text: string; stripes: string }> = {
	amber: {
		band: "bg-brand-amber",
		text: "text-brand-charcoal",
		stripes:
			"repeating-linear-gradient(-45deg, var(--color-brand-charcoal) 0 6px, var(--color-brand-amber) 6px 12px)",
	},
	neutral: {
		band: "bg-brand-graphite",
		text: "text-brand-mist",
		stripes:
			"repeating-linear-gradient(-45deg, var(--color-brand-charcoal) 0 6px, color-mix(in oklab, var(--color-brand-mist) 55%, transparent) 6px 12px)",
	},
};

export function ConstructionTape({
	label,
	size = "sm",
	tone = "amber",
	className = "",
}: ConstructionTapeProps) {
	const unit = `${label} ✦ `;
	const repeats = Math.max(1, Math.ceil(MIN_COPY_CHARS / unit.length));
	const copy = unit.repeat(repeats);
	const { height, stripe, text, charTime } = SIZES[size];
	const colors = TONES[tone];
	const style = {
		"--tape-duration": `${(copy.length * charTime).toFixed(1)}s`,
	} as CSSProperties;

	return (
		<div
			aria-hidden
			className={`flex w-full flex-col justify-between overflow-hidden ${colors.band} ${height} ${className}`}
		>
			<div className={`${stripe} shrink-0`} style={{ backgroundImage: colors.stripes }} />
			<div className="flex overflow-hidden">
				<div
					style={style}
					className={`flex shrink-0 animate-marquee whitespace-nowrap font-mono font-bold uppercase tracking-[0.25em] [animation-duration:var(--tape-duration)] motion-reduce:animate-none ${colors.text} ${text}`}
				>
					<span>{copy}</span>
					<span>{copy}</span>
				</div>
			</div>
			<div className={`${stripe} shrink-0`} style={{ backgroundImage: colors.stripes }} />
		</div>
	);
}
