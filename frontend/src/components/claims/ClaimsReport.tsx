"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { Claim } from "@/lib/api";
import { CLAIM_META, type ClaimMeta } from "@/lib/claims";
import { useScrambleText } from "@/lib/useScrambleText";

type ClaimsReportProps = {
	claims: Claim[];
};

function formatNumber(index: number) {
	return String(index + 1).padStart(2, "0");
}

function StatusTag({ meta, label }: { meta?: ClaimMeta; label: string }) {
	const available = meta?.status === "available";
	return (
		<span
			className={`shrink-0 whitespace-nowrap rounded border px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.15em] ${
				available
					? "border-brand-amber/60 text-brand-amber"
					: "border-brand-line text-brand-mist"
			}`}
		>
			{available ? "●" : "○"} {label}
		</span>
	);
}

function BigNumber({ value }: { value: string }) {
	const scrambled = useScrambleText(value);
	return (
		<span
			aria-hidden
			className="block font-display text-[clamp(8rem,14vw,13rem)] font-medium leading-[0.8] tracking-tighter text-transparent [-webkit-text-stroke:2px_var(--color-brand-amber)]"
		>
			{scrambled}
		</span>
	);
}

function ClaimDetail({ slug, meta }: { slug: string; meta?: ClaimMeta }) {
	const { t } = useTranslation();
	const links = meta?.status === "available" ? meta.links : undefined;

	return (
		<div className="space-y-5">
			<p className="max-w-md leading-relaxed text-brand-mist">
				{t(`claims.${slug}.method`)}
			</p>
			{meta && (
				<p className="font-mono text-[11px] leading-relaxed tracking-[0.2em] text-brand-ivory/70">
					{meta.stack}
				</p>
			)}
			{links ? (
				<div className="flex flex-wrap items-center gap-x-5 gap-y-3">
					<a
						href={links.run}
						target="_blank"
						rel="noreferrer"
						className="rounded-full bg-brand-amber px-5 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-brand-charcoal transition-colors hover:bg-brand-amber-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
					>
						{t("claimsSection.run")} →
					</a>
					{(["code", "endpoint", "test"] as const).map((key) =>
						links[key] ? (
							<a
								key={key}
								href={links[key]}
								target="_blank"
								rel="noreferrer"
								className="font-mono text-xs uppercase tracking-[0.2em] text-brand-ivory underline decoration-brand-line underline-offset-4 transition-colors hover:decoration-brand-amber focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
							>
								{t(`claimsSection.${key}`)}
							</a>
						) : null,
					)}
				</div>
			) : (
				<p className="font-mono text-xs uppercase tracking-[0.2em] text-brand-mist">
					{t("claimsSection.soonNote")}
				</p>
			)}
		</div>
	);
}

export function ClaimsReport({ claims }: ClaimsReportProps) {
	const { t } = useTranslation();
	const ordered = [...claims].sort((a, b) => a.ordem - b.ordem);
	const [open, setOpen] = useState<string | null>(null);
	const [focused, setFocused] = useState<string | null>(
		ordered[0]?.slug ?? null,
	);

	const focusedIndex = ordered.findIndex((claim) => claim.slug === focused);
	const focusedClaim = focusedIndex >= 0 ? ordered[focusedIndex] : undefined;

	function toggle(slug: string) {
		setFocused(slug);
		setOpen((current) => (current === slug ? null : slug));
	}

	return (
		<section
			id="ensaios"
			aria-labelledby="claims-title"
			className="mx-auto w-full max-w-7xl scroll-mt-8 px-6 py-24 md:px-14 lg:py-32"
		>
			<p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-amber">
				{t("claimsSection.eyebrow")}
			</p>
			<h2
				id="claims-title"
				className="mt-4 font-display text-[clamp(2.5rem,8vw,6rem)] font-medium uppercase leading-[0.95] tracking-tight"
			>
				{t("claimsSection.title", { count: ordered.length })}{" "}
				<span className="text-brand-amber">
					{t("claimsSection.titleAccent")}
				</span>
			</h2>
			<p className="mt-6 max-w-xl leading-relaxed text-brand-mist">
				{t("claimsSection.intro")}
			</p>

			<div className="mt-14 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
				<ol className="border-b border-brand-line">
					{ordered.map((claim, index) => {
						const meta = CLAIM_META[claim.slug];
						const isOpen = open === claim.slug;
						const isFocused = focused === claim.slug;
						const buttonId = `claim-${claim.slug}`;
						const regionId = `claim-${claim.slug}-detail`;
						const title = t(`claims.${claim.slug}.title`, {
							defaultValue: claim.titulo,
						});

						return (
							<li key={claim.slug} className="border-t border-brand-line">
								<button
									id={buttonId}
									type="button"
									aria-expanded={isOpen}
									aria-controls={regionId}
									onClick={() => toggle(claim.slug)}
									onMouseEnter={() => setFocused(claim.slug)}
									onFocus={() => setFocused(claim.slug)}
									className="group flex w-full items-start gap-4 py-5 text-left focus-visible:outline-none md:items-center lg:py-4"
								>
									<span
										className={`w-8 shrink-0 pt-1.5 font-mono text-xs transition-colors md:pt-0 ${
											isOpen ? "text-brand-amber" : "text-brand-mist"
										} ${isFocused ? "lg:text-brand-amber" : "lg:text-brand-mist"}`}
									>
										{formatNumber(index)}
									</span>

									<span className="flex min-w-0 flex-1 flex-col items-start gap-2 md:flex-row md:items-center md:gap-4">
										<span
											className={`min-w-0 break-words font-display text-lg font-medium uppercase leading-tight tracking-tight decoration-2 underline-offset-4 transition-colors duration-300 group-focus-visible:underline md:flex-1 md:text-2xl ${
												isOpen ? "text-brand-amber" : ""
											} ${isFocused ? "lg:text-brand-amber" : "lg:text-brand-ivory"}`}
										>
											{title}
										</span>
										<StatusTag
											meta={meta}
											label={t(
												`claimsSection.status.${meta?.status ?? "soon"}`,
											)}
										/>
									</span>

									<span
										aria-hidden
										className={`pt-0.5 font-mono text-lg text-brand-mist transition-transform duration-300 motion-reduce:transition-none md:pt-0 lg:hidden ${
											isOpen ? "rotate-45" : ""
										}`}
									>
										+
									</span>
								</button>

								<div
									id={regionId}
									role="region"
									aria-labelledby={buttonId}
									inert={!isOpen}
									className={`grid transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none lg:hidden ${
										isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
									}`}
								>
									<div className="overflow-hidden">
										<div className="pb-6 pl-12">
											<ClaimDetail slug={claim.slug} meta={meta} />
										</div>
									</div>
								</div>
							</li>
						);
					})}
				</ol>

				<aside aria-live="polite" className="hidden lg:block">
					<div className="sticky top-24">
						{focusedClaim && (
							<div
								key={focusedClaim.slug}
								className="space-y-6 transition duration-500 starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none"
							>
								<BigNumber value={formatNumber(focusedIndex)} />
								<h3 className="font-display text-3xl font-medium uppercase leading-tight tracking-tight">
									{t(`claims.${focusedClaim.slug}.title`, {
										defaultValue: focusedClaim.titulo,
									})}
								</h3>
								<ClaimDetail
									slug={focusedClaim.slug}
									meta={CLAIM_META[focusedClaim.slug]}
								/>
							</div>
						)}
					</div>
				</aside>
			</div>
		</section>
	);
}
