"use client";

import { useEffect, useRef, type ReactNode } from "react";

type ClaimSheetProps = {
	open: boolean;
	titleId: string;
	closeLabel: string;
	onRequestClose: () => void;
	children: ReactNode;
};

export function ClaimSheet({
	open,
	titleId,
	closeLabel,
	onRequestClose,
	children,
}: ClaimSheetProps) {
	const ref = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
		return () => {
			if (dialog.open) dialog.close();
		};
	}, [open]);

	useEffect(() => {
		if (!open) return;
		const root = document.documentElement;
		const previous = root.style.overflow;
		root.style.overflow = "hidden";
		return () => {
			root.style.overflow = previous;
		};
	}, [open]);

	return (
		<dialog
			ref={ref}
			aria-labelledby={titleId}
			aria-modal="true"
			onCancel={(event) => {
				event.preventDefault();
				onRequestClose();
			}}
			onClick={(event) => {
				if (event.target === event.currentTarget) onRequestClose();
			}}
			className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none translate-y-full overflow-hidden rounded-t-2xl border-t border-brand-line bg-brand-graphite p-0 text-brand-ivory transition-[translate,overlay,display] transition-discrete duration-300 ease-out backdrop:bg-black/65 open:translate-y-0 starting:open:translate-y-full motion-reduce:transition-none lg:hidden"
		>
			<div className="flex max-h-[85dvh] flex-col">
				<div className="relative flex shrink-0 items-center justify-end px-3 pt-3 pb-1">
					<span
						aria-hidden
						className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-brand-line"
					/>
					<button
						type="button"
						onClick={onRequestClose}
						aria-label={closeLabel}
						className="grid h-9 w-9 place-items-center rounded-full font-mono text-sm text-brand-mist transition-colors hover:text-brand-ivory focus-visible:outline-2 focus-visible:outline-brand-lime"
					>
						✕
					</button>
				</div>
				<div className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
					{children}
				</div>
			</div>
		</dialog>
	);
}
