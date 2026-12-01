"use client";

import { useTranslation } from "react-i18next";

import { ConstructionTape } from "@/components/ConstructionTape";
import { useExperience } from "@/components/experience/ExperienceProvider";

type HeroTapeProps = {
	total: number;
};

export function HeroTape({ total }: HeroTapeProps) {
	const { t } = useTranslation();
	const { verified } = useExperience();
	const count = Math.min(verified.length, total);
	const label =
		count > 0
			? t("home.scrollProgress", { verified: count, total })
			: t("home.scrollIdle", { count: total });

	return (
		<div>
			<ConstructionTape label={t("home.tape")} tone="neutral" />
			<div className="shell">
				<a
					href="#ensaios"
					aria-label={`${t("home.scroll")}: ${label}`}
					className="group flex w-fit origin-top flex-col focus-visible:outline-none motion-safe:animate-sway"
				>
					<span aria-hidden className="relative block h-3">
						<span className="absolute inset-y-0 left-4 w-px bg-brand-mist/60" />
						<span className="absolute inset-y-0 right-4 w-px bg-brand-mist/60" />
					</span>
					<span className="inline-flex min-h-11 items-center gap-2 border-[1.5px] border-brand-mist/60 bg-brand-charcoal px-3 font-mono text-xs uppercase tracking-[0.2em] text-brand-ivory transition-colors group-hover:border-brand-amber group-hover:bg-brand-graphite group-focus-visible:border-brand-amber group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-brand-amber">
						<span aria-hidden className="text-brand-mist transition-colors group-hover:text-brand-amber group-focus-visible:text-brand-amber">
							↓
						</span>
						<span aria-hidden className="tabular-nums">
							{label}
						</span>
					</span>
				</a>
			</div>
		</div>
	);
}
