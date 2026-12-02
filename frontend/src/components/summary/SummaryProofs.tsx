"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";

import { useExperience } from "@/components/experience/ExperienceProvider";
import type { Claim } from "@/lib/api";
import { CLAIM_META } from "@/lib/claims";

export function SummaryProofs({ claims, lang }: { claims: Claim[]; lang: string }) {
	const { t, i18n } = useTranslation();
	const { verifiedAt } = useExperience();
	const dateFormat = new Intl.DateTimeFormat(i18n.language, { day: "2-digit", month: "2-digit" });

	const numbered = claims.map((claim, index) => ({
		claim,
		number: String(index + 1).padStart(2, "0"),
	}));
	const available = numbered.filter(
		({ claim }) => CLAIM_META[claim.slug as keyof typeof CLAIM_META]?.status === "available",
	);
	const pending = claims.length - available.length;

	function stampOf(slug: string) {
		const iso = verifiedAt[slug];
		if (iso === undefined) return null;
		const date = new Date(iso);
		return Number.isNaN(date.getTime()) ? "✓" : `✓ ${dateFormat.format(date)}`;
	}

	return (
		<div>
			<h2 className="font-mono text-[11px] tracking-[0.2em] text-brand-mist uppercase md:text-xs">
				{t("summary.provenTitle")}
			</h2>

			<ul className="mt-3 border-t border-brand-line">
				{available.map(({ claim, number }) => {
					const stamp = stampOf(claim.slug);
					return (
						<li
							key={claim.slug}
							className="flex items-center justify-between gap-4 border-b border-brand-line py-3"
						>
							<span className="flex items-baseline gap-3">
								<span className="font-mono text-xs text-brand-mist">{number}</span>
								<span className="font-display text-base font-medium uppercase md:text-lg">
									{t(`claims.${claim.slug}.title`)}
								</span>
							</span>
							{stamp ? (
								<span className="-rotate-3 border-[1.5px] border-brand-amber px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-brand-amber">
									{stamp}
								</span>
							) : (
								<span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-brand-amber" />
							)}
						</li>
					);
				})}

				{pending > 0 && (
					<li className="flex items-center justify-between gap-4 border-b border-brand-line py-3 text-brand-mist">
						<span className="font-mono text-xs tracking-[0.15em] uppercase">
							{t("summary.pending", { count: pending })}
						</span>
						<span aria-hidden>○</span>
					</li>
				)}
			</ul>

			<Link
				href={`/${lang}#ensaios`}
				className="mt-4 inline-flex min-h-11 items-center gap-2 text-base text-brand-ivory underline underline-offset-[6px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
			>
				{t("summary.seeAll")}
				<span aria-hidden>→</span>
			</Link>
		</div>
	);
}