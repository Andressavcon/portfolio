"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";

import { useExperience } from "@/components/experience/ExperienceProvider";
import { RESUME_PATH } from "@/lib/career";

type Action = { href: string; label: string; icon: string; download?: boolean };

const PRIMARY =
	"inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[10px] bg-brand-amber px-6 font-medium text-brand-charcoal transition-colors hover:bg-brand-amber-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber min-[480px]:w-auto md:min-h-14";

const SECONDARY =
	"inline-flex min-h-11 items-center gap-2 text-base text-brand-ivory underline decoration-brand-mist/60 underline-offset-[6px] transition-colors hover:decoration-brand-amber focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber";

function ActionLink({
	action,
	className,
}: {
	action: Action;
	className: string;
}) {
	const content = (
		<>
			{action.label}
			<span aria-hidden>{action.icon}</span>
		</>
	);
	return action.download ? (
		<a href={action.href} download className={className}>
			{content}
		</a>
	) : (
		<Link href={action.href} className={className}>
			{content}
		</Link>
	);
}

export function HeroActions() {
	const { t } = useTranslation();
	const { profile } = useExperience();

	const verify: Action = {
		href: "#ensaios",
		label: t("home.start"),
		icon: "→",
	};
	const resume: Action = {
		href: RESUME_PATH,
		label: t("home.resume"),
		icon: "↓",
		download: true,
	};
	const [primary, secondary] =
		profile === "quick" ? [resume, verify] : [verify, resume];

	return (
		<div className="flex flex-wrap items-center gap-x-8 gap-y-2">
			<ActionLink action={primary} className={PRIMARY} />
			<ActionLink action={secondary} className={SECONDARY} />
		</div>
	);
}
