"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";

import { useExperience } from "@/components/experience/ExperienceProvider";

type Action = { href: string; label: string };

const PRIMARY =
	"inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[10px] bg-brand-amber px-6 font-medium text-brand-charcoal transition-colors hover:bg-brand-amber-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber min-[480px]:w-auto md:min-h-14";

const SECONDARY =
	"inline-flex min-h-11 items-center gap-2 text-base text-brand-ivory underline decoration-brand-mist/60 underline-offset-[6px] transition-colors hover:decoration-brand-amber focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber";

export function HeroActions() {
	const { t, i18n } = useTranslation();
	const { profile } = useExperience();

	const verify: Action = { href: "#ensaios", label: t("home.start") };
	const summary: Action = {
		href: `/${i18n.language}/resumo`,
		label: t("home.summary"),
	};
	const [primary, secondary] =
		profile === "quick" ? [summary, verify] : [verify, summary];

	return (
		<div className="flex flex-wrap items-center gap-x-8 gap-y-2">
			<Link href={primary.href} className={PRIMARY}>
				{primary.label}
				<span aria-hidden>→</span>
			</Link>
			<Link href={secondary.href} className={SECONDARY}>
				{secondary.label}
				<span aria-hidden>→</span>
			</Link>
		</div>
	);
}
