import type { ReactNode } from "react";

type ProofBoxProps = {
	label: string;
	live?: boolean;
	children: ReactNode;
};

export function ProofBox({ label, live = false, children }: ProofBoxProps) {
	return (
		<div className="relative min-w-0 overflow-hidden rounded-xl border border-brand-line bg-[#0b0b0d] px-4 pt-10 pb-4">
			<span
				className={`absolute top-3.5 left-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] ${
					live ? "text-brand-lime" : "text-brand-mist"
				}`}
			>
				{live && (
					<span aria-hidden className="relative flex h-2 w-2">
						<span className="absolute inline-flex h-full w-full rounded-full bg-brand-lime opacity-75 motion-safe:animate-ping" />
						<span className="relative inline-flex h-2 w-2 rounded-full bg-brand-lime" />
					</span>
				)}
				{label}
			</span>
			{children}
		</div>
	);
}
