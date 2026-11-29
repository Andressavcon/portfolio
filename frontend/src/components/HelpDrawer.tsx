"use client";

import { useId, useRef, type ReactNode } from "react";

type HelpDrawerProps = {
	title: string;
	children: ReactNode;
	onSite?: ReactNode;
	docsHref?: string;
	labels?: HelpLabels;
};

type HelpLabels = {
	onSite: string;
	label: string;
	open: string;
	close: string;
	docs: string;
	comingSoon: string;
};

const DEFAULT_LABELS: HelpLabels = {
	onSite: "NA OBRA",
	label: "AJUDA",
	open: "Ajuda",
	close: "Fechar ajuda",
	docs: "VER DOCUMENTAÇÃO COMPLETA →",
	comingSoon: "DOCUMENTAÇÃO COMPLETA EM BREVE",
};

export function HelpDrawer({
	title,
	children,
	onSite,
	docsHref,
	labels = DEFAULT_LABELS,
}: HelpDrawerProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const titleId = useId();

	const openDialog = () => {
		dialogRef.current?.showModal();
		titleRef.current?.focus();
	};

	const closeDialog = () => dialogRef.current?.close();

	return (
		<>
			<button
				type="button"
				onClick={openDialog}
				aria-label={`${labels.open}: ${title}`}
				aria-haspopup="dialog"
				className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-brand-line font-mono text-[10px] text-brand-mist opacity-50 transition duration-200 hover:border-brand-amber hover:text-brand-amber hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber"
			>
				?
			</button>

			<dialog
				ref={dialogRef}
				aria-labelledby={titleId}
				onClick={(event) => {
					if (event.target === dialogRef.current) closeDialog();
				}}
				className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-transparent p-0 text-inherit translate-x-full opacity-0 transition-[translate,opacity,display,overlay] duration-300 ease-out transition-discrete open:translate-x-0 open:opacity-100 starting:open:translate-x-full starting:open:opacity-0 backdrop:bg-black/0 backdrop:transition-[background-color,backdrop-filter,display,overlay] backdrop:duration-300 backdrop:transition-discrete open:backdrop:bg-black/60 open:backdrop:backdrop-blur-sm starting:open:backdrop:bg-black/0 motion-reduce:transition-none motion-reduce:backdrop:transition-none"
			>
				<div className="flex h-full flex-col border-l border-brand-line bg-brand-charcoal">
					<div
						aria-hidden
						className="h-px w-full bg-linear-to-r from-brand-amber via-brand-amber/40 to-brand-cyan"
					/>

					<header className="flex items-start justify-between gap-4 px-7 pt-7 pb-5">
						<div className="space-y-2">
							<p className="font-mono text-[11px] tracking-[0.2em] text-brand-cyan">
								{labels.label}
							</p>
							<h2
								id={titleId}
								ref={titleRef}
								tabIndex={-1}
								className="font-display text-2xl leading-tight font-medium outline-none"
							>
								{title}
							</h2>
						</div>
						<button
							type="button"
							onClick={closeDialog}
							aria-label={labels.close}
							className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-line text-brand-mist transition-colors hover:border-brand-mist hover:text-inherit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber"
						>
							<svg
								aria-hidden
								viewBox="0 0 24 24"
								className="h-4 w-4"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
							>
								<path d="M6 6l12 12M18 6L6 18" />
							</svg>
						</button>
					</header>

					<div className="flex-1 space-y-6 overflow-y-auto px-7 pb-7">
						<section className="space-y-3 text-[15px] leading-relaxed text-brand-mist">
							{children}
						</section>

						{onSite && (
							<section className="rounded-xl border border-brand-line bg-white/2 p-5">
								<p className="mb-2 font-mono text-[11px] tracking-[0.2em] text-brand-amber">
									{labels.onSite}
								</p>
								<div className="text-[15px] leading-relaxed text-brand-mist">
									{onSite}
								</div>
							</section>
						)}
					</div>

					<footer className="border-t border-brand-line px-7 py-4">
						{docsHref ? (
							<a
								href={docsHref}
								className="font-mono text-xs tracking-widest text-brand-mist transition-colors hover:text-brand-amber"
							>
								{labels.docs}
							</a>
						) : (
							<p className="font-mono text-xs tracking-widest text-brand-mist/60">
								{labels.comingSoon}
							</p>
						)}
					</footer>
				</div>
			</dialog>
		</>
	);
}
