"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";

import { useExperience } from "@/components/experience/ExperienceProvider";
import { ProfileGreeting } from "@/components/experience/ProfileGreeting";
import type { Claim } from "@/lib/api";
import { splitClaims, type ClaimEntry } from "@/lib/claims";

import { ClaimPanel } from "./ClaimPanel";
import { ClaimSheet } from "./ClaimSheet";

type ClaimsReportProps = {
	claims: Claim[];
};

const MOBILE = "(max-width: 1023px)";
const PANEL_ID = "claim-panel";

const buttonId = (slug: string) => `claim-${slug}`;

function LiveDot() {
	return (
		<span aria-hidden className="relative flex h-2.5 w-2.5 shrink-0">
			<span className="absolute inline-flex h-full w-full rounded-full bg-brand-lime opacity-60 motion-safe:animate-ping" />
			<span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-lime" />
		</span>
	);
}

export function ClaimsReport({ claims }: ClaimsReportProps) {
	const { t } = useTranslation();
	const { profile, verified, markVerified } = useExperience();
	const { ready, coming } = splitClaims(claims);
	const [selected, setSelected] = useState<string | null>(
		ready[0]?.claim.slug ?? null,
	);
	const [sheet, setSheet] = useState<string | null>(null);
	const [showComing, setShowComing] = useState(false);
	const pendingRef = useRef<string | null>(null);
	const pushedRef = useRef(false);
	const returnRef = useRef<string | null>(null);
	const markVerifiedRef = useRef(markVerified);

	const current = ready.find((entry) => entry.claim.slug === selected);
	const sheetEntry = ready.find((entry) => entry.claim.slug === sheet);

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
		if (!sheet) return;
		const media = window.matchMedia(MOBILE);

		function onPop() {
			if (!pushedRef.current) return;
			pushedRef.current = false;
			setSheet(null);
		}

		function onResize() {
			if (!media.matches) closeSheet();
		}

		window.addEventListener("popstate", onPop);
		media.addEventListener("change", onResize);
		return () => {
			window.removeEventListener("popstate", onPop);
			media.removeEventListener("change", onResize);
		};
	}, [sheet]);

	useEffect(() => {
		if (sheet || !returnRef.current) return;
		document.getElementById(buttonId(returnRef.current))?.focus();
		returnRef.current = null;
	}, [sheet]);

	function openSheet(slug: string) {
		returnRef.current = slug;
		window.history.pushState(null, "");
		pushedRef.current = true;
		setSheet(slug);
	}

	function closeSheet() {
		if (pushedRef.current) window.history.back();
		else setSheet(null);
	}

	function choose(slug: string) {
		setSelected(slug);
		if (window.matchMedia(MOBILE).matches) openSheet(slug);
	}

	function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
		const step =
			event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
		if (!step) return;
		event.preventDefault();
		const next = ready[(index + step + ready.length) % ready.length];
		setSelected(next.claim.slug);
		document.getElementById(buttonId(next.claim.slug))?.focus();
	}

	function titleOf(entry: ClaimEntry) {
		return t(`claims.${entry.claim.slug}.title`, {
			defaultValue: entry.claim.titulo,
		});
	}

	return (
		<section
			id="ensaios"
			aria-labelledby="claims-title"
			className="shell scroll-mt-8 pt-(--space-block) pb-(--space-block)"
		>
			<div className="@container">
				<p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-amber">
					{t("claimsSection.eyebrow")}
				</p>
				<h2
					id="claims-title"
					className="mt-4 font-display text-display-m font-medium uppercase tracking-tight text-balance"
				>
					{t("claimsSection.title", { count: claims.length })}{" "}
					<span className="text-brand-mist">
						{t("claimsSection.titleAccent")}
					</span>
				</h2>
				<p className="mt-6 max-w-xl leading-relaxed text-brand-mist">
					{t("claimsSection.intro", { context: profile ?? undefined })}
				</p>
				<div className="mt-3">
					<ProfileGreeting />
				</div>

				<ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.15em] text-brand-mist">
					<li className="flex items-center gap-2">
						<LiveDot />
						{t("claimsSection.status.available")}
					</li>
					<li>
						<span aria-hidden>○</span> {t("claimsSection.status.soon")}
					</li>
					<li>
						<span aria-hidden className="text-brand-amber">
							✓
						</span>{" "}
						{t("claimsSection.status.verified")}
					</li>
				</ul>
			</div>

			<div className="mt-(--space-block) lg:grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
				<div>
					<p className="mb-4 font-mono text-xs uppercase tracking-[0.3em] text-brand-amber">
						{t("claimsSection.readyTitle", { count: ready.length })}
					</p>
					<ol>
						{ready.map((entry, index) => {
							const { slug } = entry.claim;
							const isSelected = selected === slug;
							const isVerified = verified.includes(slug);
							return (
								<li
									key={slug}
									className={`bleed-x border-t border-brand-line transition-colors duration-300 md:-mx-4 md:px-4 ${
										isSelected ? "lg:bg-brand-graphite" : ""
									}`}
								>
									<button
										id={buttonId(slug)}
										type="button"
										aria-pressed={isSelected}
										aria-controls={PANEL_ID}
										onClick={() => choose(slug)}
										onKeyDown={(event) => moveFocus(event, index)}
										className="group flex w-full items-center gap-4 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-lime lg:py-4"
									>
										<span
											className={`w-8 shrink-0 font-mono text-xs transition-colors ${
												isSelected ? "lg:text-brand-lime" : ""
											} text-brand-mist`}
										>
											{entry.number}
										</span>
										<span
											className={`min-w-0 flex-1 break-words font-display text-lg font-medium uppercase leading-tight tracking-tight transition-colors md:text-2xl ${
												isSelected ? "lg:text-brand-lime" : ""
											}`}
										>
											{titleOf(entry)}
										</span>
										<span className="flex shrink-0 items-center gap-3">
											{isVerified ? (
												<span
													aria-hidden
													className="font-mono text-sm text-brand-amber"
												>
													✓
												</span>
											) : (
												<LiveDot />
											)}
											<span className="sr-only">
												{t(
													`claimsSection.status.${isVerified ? "verified" : "available"}`,
												)}
											</span>
											<span
												aria-hidden
												className="font-mono text-brand-mist transition-transform group-hover:translate-x-0.5 lg:hidden"
											>
												→
											</span>
										</span>
									</button>
								</li>
							);
						})}
					</ol>

					{coming.length > 0 && (
						<div className="border-t border-brand-line">
							<button
								type="button"
								aria-expanded={showComing}
								aria-controls="claims-coming"
								onClick={() => setShowComing((value) => !value)}
								className="my-4 flex w-full items-center justify-between gap-3 rounded border border-dashed border-brand-line px-4 py-3 text-left font-mono text-xs uppercase tracking-[0.2em] text-brand-mist transition-colors hover:border-brand-amber hover:text-brand-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime"
							>
								<span>
									{showComing
										? t("claimsSection.hideComing")
										: t("claimsSection.moreComing", { count: coming.length })}
								</span>
								<span
									aria-hidden
									className={`transition duration-300 motion-reduce:transition-none ${showComing ? "rotate-180" : ""}`}
								>
									▾
								</span>
							</button>
							<div
								id="claims-coming"
								inert={!showComing}
								className={`grid transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none ${
									showComing ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
								}`}
							>
								<ol className="overflow-hidden">
									{coming.map((entry) => (
										<li
											key={entry.claim.slug}
											className="flex items-start gap-4 border-t border-brand-line py-4 first:border-t-0"
										>
											<span className="w-8 shrink-0 pt-0.5 font-mono text-xs text-brand-mist">
												{entry.number}
											</span>
											<span className="min-w-0 flex-1">
												<span className="block break-words font-display text-base font-medium uppercase leading-tight tracking-tight text-brand-ivory/70">
													{titleOf(entry)}
												</span>
												{entry.meta && (
													<span className="mt-1 block break-words font-mono text-[10px] tracking-[0.2em] text-brand-mist">
														{entry.meta.stack}
													</span>
												)}
											</span>
											<span
												aria-hidden
												className="shrink-0 pt-0.5 font-mono text-xs text-brand-mist"
											>
												○
											</span>
											<span className="sr-only">
												{t("claimsSection.status.soon")}
											</span>
										</li>
									))}
								</ol>
							</div>
						</div>
					)}
				</div>

				<aside id={PANEL_ID} className="hidden lg:block">
					<div className="sticky top-24">
						{current && (
							<div
								key={current.claim.slug}
								className="transition duration-300 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none"
							>
								<ClaimPanel
									entry={current}
									titleId="claim-panel-title"
									verified={verified.includes(current.claim.slug)}
									onRun={() => {
										pendingRef.current = current.claim.slug;
									}}
								/>
							</div>
						)}
					</div>
				</aside>
			</div>

			<ClaimSheet
				open={sheetEntry !== undefined}
				titleId="claim-sheet-title"
				closeLabel={t("claimsSection.close")}
				onRequestClose={closeSheet}
			>
				{sheetEntry && (
					<ClaimPanel
						key={sheetEntry.claim.slug}
						entry={sheetEntry}
						titleId="claim-sheet-title"
						verified={verified.includes(sheetEntry.claim.slug)}
						replaceOnRun
						onLeave={() => {
							pushedRef.current = false;
							returnRef.current = null;
							setSheet(null);
						}}
						onRun={() => {
							pendingRef.current = sheetEntry.claim.slug;
						}}
					/>
				)}
			</ClaimSheet>
		</section>
	);
}
