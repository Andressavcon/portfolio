"use client";

import { useEffect, useRef, type ReactNode } from "react";

const INK_END = 0.42;
const CONTENT_START = 0.3;
const CONTENT_LENGTH = 0.14;
const DETAILS_AT = 0.55;
const MAX_SCALE = 5.2;
const COVERED_AT = 0.97;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const easeOut = (value: number) => 1 - (1 - value) ** 3;

type InkRevealProps = {
	id?: string;
	tone?: "amber" | "dark";
	children: ReactNode;
};

export function InkReveal({ id, tone = "amber", children }: InkRevealProps) {
	const trackRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const track = trackRef.current;
		if (!track) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		let frame = 0;

		const update = () => {
			frame = 0;
			const rect = track.getBoundingClientRect();
			const scrollable = rect.height - window.innerHeight;
			const progress = scrollable > 0 ? clamp(-rect.top / scrollable) : 1;
			const ink = easeOut(clamp(progress / INK_END));
			const content = clamp((progress - CONTENT_START) / CONTENT_LENGTH);

			track.style.setProperty("--ink-scale", String(ink * MAX_SCALE));
			track.style.setProperty("--ink-turn", `${progress * 50}deg`);
			track.style.setProperty("--ink-content", String(content));
			track.dataset.details = progress > DETAILS_AT ? "on" : "off";
			track.dataset.covered = ink > COVERED_AT ? "on" : "off";
		};

		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		update();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
		};
	}, []);

	return (
		<div
			id={id}
			ref={trackRef}
			className="ink-track"
			data-tone={tone}
			data-details="on"
			data-covered="on"
		>
			<div className="ink-stage">
				<svg className="ink-blob" viewBox="0 0 200 200" aria-hidden>
					<path
						transform="translate(100 100)"
						d="M43.6-58.9C56.9-50.6,67.6-37.6,73.2-22.4C78.8-7.2,79.3,10.2,72.6,24.4C65.9,38.6,52,49.6,36.9,57.3C21.8,65,5.5,69.4-11.6,70.1C-28.7,70.8-46.6,67.8-58.5,57.3C-70.4,46.8-76.3,28.8-77.4,11.2C-78.5-6.4-74.8-23.6-65.5-36.6C-56.2-49.6-41.3-58.4-26.6-66.3C-11.9-74.2,2.6-81.2,16.6-79.4C30.6-77.6,30.3-67.2,43.6-58.9Z"
					/>
				</svg>
				<div className="ink-content">{children}</div>
			</div>
		</div>
	);
}
