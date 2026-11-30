"use client";

import { useTranslation } from "react-i18next";

import { useExperience } from "./ExperienceProvider";

export function ConstructionToggle() {
	const { t } = useTranslation();
	const { constructionMode, toggleConstructionMode } = useExperience();

	return (
		<button
			type="button"
			role="switch"
			aria-checked={constructionMode}
			aria-label={t("experience.constructionMode")}
			onClick={toggleConstructionMode}
			className="group inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-brand-mist transition-colors hover:text-brand-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
		>
			<svg
				aria-hidden
				viewBox="0 0 24 24"
				className={`h-4 w-4 transition-colors ${constructionMode ? "text-brand-amber" : ""}`}
				fill="none"
				stroke="currentColor"
				strokeWidth="1.75"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<path d="M3 17 17 3l4 4L7 21l-4-4Z" />
				<path d="m7 13 2 2M10 10l2 2M13 7l2 2" />
			</svg>
			<span className="hidden sm:inline">{t("experience.constructionMode")}</span>
			<span
				aria-hidden
				className={`relative h-5 w-9 rounded-full border transition-colors duration-300 ${
					constructionMode ? "border-brand-amber bg-brand-amber/20" : "border-brand-line"
				}`}
			>
				<span
					className={`absolute top-0.5 left-0.5 h-3.5 w-3.5 rounded-full transition duration-300 motion-reduce:transition-none ${
						constructionMode ? "translate-x-4 bg-brand-amber" : "bg-brand-mist"
					}`}
				/>
			</span>
		</button>
	);
}