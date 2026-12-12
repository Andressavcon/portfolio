import type { CSSProperties, ReactNode, Ref } from "react";

import { buttonVars, type XrayState } from "@/lib/xray";

type XrayButtonProps = {
	state: XrayState;
	ref?: Ref<HTMLButtonElement>;
	label?: string;
	faceClassName?: string;
	face?: ReactNode;
	children?: ReactNode;
};

export function XrayButton({
	state,
	ref,
	label,
	faceClassName = "text-lg",
	face,
	children,
}: XrayButtonProps) {
	return (
		<button
			ref={ref}
			type="button"
			aria-label={label}
			style={buttonVars(state) as CSSProperties}
			className="group relative cursor-pointer rounded-(--r) border-0 bg-transparent p-0 outline-offset-[6px] translate-y-(--ty) transition-[filter] hover:brightness-110 active:translate-y-(--ty-on) focus:outline-none focus-visible:[outline:var(--ring)]"
		>
			<span
				aria-hidden
				className="absolute inset-0 translate-y-(--sh) rounded-(--r) bg-black/45 opacity-(--depth) blur-[5px] transition-transform duration-600 ease-[cubic-bezier(0.3,0.7,0.4,1)] group-hover:translate-y-[calc(var(--sh)*1.5)] group-hover:duration-250 group-active:translate-y-px group-active:duration-[34ms] motion-reduce:transition-none"
			/>
			<span
				aria-hidden
				className="absolute inset-0 rounded-(--r) bg-[linear-gradient(to_left,color-mix(in_srgb,var(--edge)_60%,black)_0%,var(--edge)_8%,var(--edge)_92%,color-mix(in_srgb,var(--edge)_60%,black)_100%)] opacity-(--depth)"
			/>
			<span
				className={`relative block overflow-hidden translate-y-(--lift) rounded-(--r) bg-(--bg) [padding:var(--pad)] font-display font-medium text-(--fg) transition-[translate,background-color,border-radius] duration-600 ease-[cubic-bezier(0.3,0.7,0.4,1)] group-hover:translate-y-[calc(var(--lift)*1.4)] group-hover:duration-250 group-active:translate-y-(--press) group-active:duration-[34ms] motion-reduce:transition-none ${faceClassName}`}
			>
				{state.text}
				{face}
			</span>
			{children}
		</button>
	);
}
