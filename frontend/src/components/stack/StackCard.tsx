"use client";

import { useEffect, useRef, type ReactNode } from "react";

type StackCardProps = {
	index: number;
	anchorId?: string;
	faceClassName: string;
	contentClassName?: string;
	children: ReactNode;
};

export function StackCard({
	index,
	anchorId,
	faceClassName,
	contentClassName = "",
	children,
}: StackCardProps) {
	const anchorRef = useRef<HTMLDivElement>(null);
	const cardRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const anchor = anchorRef.current;
		const card = cardRef.current;
		if (!anchor || !card) return;

		let applied: number | null = null;
		let target = 0;
		let settleTimer = 0;

		const apply = (height: number) => {
			applied = height;
			card.style.setProperty("--card-h", `${height}px`);
		};

		const hold = (before: number) => {
			let height = target;
			for (let i = 0; i < 4; i++) {
				apply(height);
				const drift = card.getBoundingClientRect().top - before;
				if (Math.abs(drift) < 0.5) return;
				height += drift;
			}
		};

		const settle = () => {
			if (applied === target) return;
			const before = card.getBoundingClientRect().top;
			apply(target);
			const after = card.getBoundingClientRect().top;
			if (after < before - 0.5) {
				window.scrollBy({
					top: anchor.getBoundingClientRect().top - before,
					behavior: "instant",
				});
			} else if (after > before + 0.5) {
				hold(before);
			}
		};

		const sync = () => {
			target = card.offsetHeight;
			if (applied === null) return apply(target);
			if (target === applied) return;
			hold(card.getBoundingClientRect().top);
			window.clearTimeout(settleTimer);
			settleTimer = window.setTimeout(settle, 200);
		};

		const resize = new ResizeObserver(sync);
		resize.observe(card);
		const reveal = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting && applied !== target) apply(target);
		});
		reveal.observe(anchor);

		return () => {
			window.clearTimeout(settleTimer);
			resize.disconnect();
			reveal.disconnect();
		};
	}, []);

	return (
		<>
			<div
				ref={anchorRef}
				id={anchorId}
				data-card={index}
				className="stack-anchor"
			/>
			<div ref={cardRef} data-card={index} className="stack-card">
				<div className={`stack-face ${faceClassName}`}>
					<div className={`stack-content ${contentClassName}`}>{children}</div>
					<div aria-hidden className="stack-veil" />
				</div>
			</div>
		</>
	);
}
