"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import { useExperience } from "@/components/experience/ExperienceProvider";
import { ProfileGreeting } from "@/components/experience/ProfileGreeting";

const HIT_MS = 750;

export function ClaimsIntro() {
	const { t } = useTranslation();
	const { profile } = useExperience();
	const word = t("claimsSection.label");
	const timersRef = useRef<number[]>([]);

	useEffect(() => {
		const timers = timersRef.current;
		return () => timers.forEach((timer) => window.clearTimeout(timer));
	}, []);

	function hit(cell: HTMLSpanElement) {
		cell.dataset.hit = "on";
		timersRef.current.push(
			window.setTimeout(() => {
				delete cell.dataset.hit;
			}, HIT_MS),
		);
	}

	return (
		<div className="shell">
			<h2
				id="claims-title"
				aria-label={word}
				className="ensaios-word font-display uppercase"
			>
				{[...word].map((letter, index) => (
					<span
						key={index}
						aria-hidden
						className="ensaios-cell"
						style={{ "--i": index } as CSSProperties}
						onPointerDown={(event) => hit(event.currentTarget)}
					>
						<span className="ensaios-letter">{letter}</span>
					</span>
				))}
			</h2>
			<div
				className="ink-detail mt-[clamp(1.5rem,5svh,3rem)] max-w-xl space-y-3 leading-relaxed"
				style={{ "--i": 0 } as CSSProperties}
			>
				<p className="text-brand-mist">
					{t("claimsSection.intro", { context: profile ?? undefined })}
				</p>
				<ProfileGreeting />
			</div>
		</div>
	);
}
