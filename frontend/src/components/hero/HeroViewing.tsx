"use client";

import { useTranslation } from "react-i18next";

import { useExperience } from "@/components/experience/ExperienceProvider";
import { PROFILE_MENU_ID } from "@/components/experience/ProfileSwitcher";

export function HeroViewing() {
	const { t } = useTranslation();
	const { profile } = useExperience();
	if (!profile) return null;

	return (
		<button
			type="button"
			popoverTarget={PROFILE_MENU_ID}
			className="mb-3 inline-flex min-h-8 w-fit items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-brand-mist uppercase transition-colors hover:text-brand-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber md:text-xs"
		>
			{t("home.viewing")}:
			<span className="text-brand-ivory">
				{t(`experience.profiles.${profile}.title`)}
			</span>
			<span aria-hidden>▾</span>
		</button>
	);
}
