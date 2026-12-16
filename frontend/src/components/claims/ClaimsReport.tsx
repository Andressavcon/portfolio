"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useExperience } from "@/components/experience/ExperienceProvider";
import type { Claim } from "@/lib/api";
import { splitClaims, type ClaimEntry } from "@/lib/claims";

import { ClaimPanel } from "./ClaimPanel";
import { LiveDot } from "./LiveDot";

type ClaimsReportProps = {
	claims: Claim[];
};

const panelId = (slug: string) => `claim-panel-${slug}`;

export function ClaimsReport({ claims }: ClaimsReportProps) {
	const { t } = useTranslation();
	const { verified, markVerified } = useExperience();
	const { ready, coming } = splitClaims(claims);
	const [open, setOpen] = useState<string | null>(null);
	const listRef = useRef<HTMLOListElement>(null);
	const pendingRef = useRef<string | null>(null);
	const markVerifiedRef = useRef(markVerified);
	const firstSlug = ready[0]?.claim.slug ?? null;

	useEffect(() => {
		markVerifiedRef.current = markVerified;
	});

	useEffect(() => {
		function handleReturn() {
			const slug = pendingRef.current;
			if (document.visibilityState !== "visible" || !slug) return;
			pendingRef.current = null;
			markVerifiedRef.current(slug);
		}

		document.addEventListener("visibilitychange", handleReturn);
		window.addEventListener("focus", handleReturn);
		return () => {
			document.removeEventListener("visibilitychange", handleReturn);
			window.removeEventListener("focus", handleReturn);
		};
	}, []);

	useEffect(() => {
		const list = listRef.current;
		if (!list || !firstSlug) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				setOpen((current) => current ?? firstSlug);
				observer.disconnect();
			},
			{ threshold: 0.35 },
		);
		observer.observe(list);
		return () => observer.disconnect();
	}, [firstSlug]);

	function toggle(slug: string) {
		setOpen((current) => (current === slug ? null : slug));
	}

	function titleOf(entry: ClaimEntry) {
		return t(`claims.${entry.claim.slug}.title`, {
			defaultValue: entry.claim.titulo,
		});
	}

	return (
		<section
			aria-labelledby="claims-title"
			className="shell pt-[clamp(1rem,4svh,2.5rem)] pb-(--space-block)"
		>
			<ol ref={listRef} className="border-t border-brand-line">
				{ready.map((entry) => {
					const { slug } = entry.claim;
					const isOpen = open === slug;
					const isVerified = verified.includes(slug);
					return (
						<li
							key={slug}
							className="claim-row border-b border-brand-line"
							data-open={isOpen || undefined}
						>
							<button
								type="button"
								aria-expanded={isOpen}
								aria-controls={panelId(slug)}
								onClick={() => toggle(slug)}
								className="claim-head group grid w-full grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 py-[clamp(0.75rem,1.4vw,1.25rem)] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:gap-4"
							>
								<span className="font-mono text-xs text-brand-mist">
									{entry.number}
								</span>
								<span className="claim-title font-display uppercase">
									{titleOf(entry)}
								</span>
								<span className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em]">
									{isVerified ? (
										<span className="text-brand-amber">
											✓
											<span className="hidden sm:inline">
												{" "}
												{t("claimsSection.status.verified")}
											</span>
										</span>
									) : (
										<span className="flex items-center gap-2 text-brand-lime">
											<LiveDot />
											<span className="hidden sm:inline">
												{t("claimsSection.status.available")}
											</span>
										</span>
									)}
									<span
										aria-hidden
										className="claim-plus text-2xl text-brand-amber"
									>
										+
									</span>
								</span>
							</button>
							<div id={panelId(slug)} className="claim-panel" inert={!isOpen}>
								<div className="overflow-hidden">
									<div className="pb-[clamp(1.5rem,3vw,2.5rem)] sm:pl-16">
										<ClaimPanel
											entry={entry}
											onRun={() => {
												pendingRef.current = slug;
											}}
										/>
									</div>
								</div>
							</div>
						</li>
					);
				})}
			</ol>

			{coming.length > 0 && (
				<div className="mt-(--space-block)">
					<p className="flex justify-between font-mono text-xs uppercase tracking-[0.3em] text-brand-mist">
						<span>{t("claimsSection.comingTitle")}</span>
						<span>{coming.length}</span>
					</p>
					<ol className="mt-3 grid gap-x-10 md:grid-cols-2">
						{coming.map((entry) => (
							<li
								key={entry.claim.slug}
								className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-brand-line py-2 text-brand-ivory/35 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:gap-4"
							>
								<span className="font-mono text-[11px]">{entry.number}</span>
								<span className="text-[0.9375rem] leading-snug md:font-display md:text-[clamp(1rem,1.9vw,1.6rem)] md:font-bold md:uppercase md:leading-tight md:tracking-tight">
									{titleOf(entry)}
								</span>
								<span className="hidden rounded-full border border-dashed border-brand-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] sm:inline">
									{t("claimsSection.status.soon")}
								</span>
								<span className="sr-only sm:hidden">
									{t("claimsSection.status.soon")}
								</span>
							</li>
						))}
					</ol>
				</div>
			)}
		</section>
	);
}
