"use client";

import {
	useEffect,
	useMemo,
	useRef,
	useState,
	type CSSProperties,
} from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";

import { useExperience } from "@/components/experience/ExperienceProvider";
import { ProfileGreeting } from "@/components/experience/ProfileGreeting";
import type { Claim } from "@/lib/api";
import { CLAIM_META, type ClaimMeta, type ClaimStatus } from "@/lib/claims";
import { useInView } from "@/lib/useInView";
import { useScrambleText } from "@/lib/useScrambleText";

type ClaimState = ClaimStatus | "verified";

type ClaimsReportProps = {
	claims: Claim[];
};

const COLLAPSE_DELAY = 450;
const STAMP_ANGLES = [-7, 5, -4, 8, -9, 4, -5, 7, -3, 6, -8, 3];
const STAMP_SHIFTS: [number, number][] = [
	[-4, 1],
	[5, -2],
	[0, 2],
	[-6, -1],
	[3, 2],
	[-2, -2],
	[6, 1],
	[-5, 0],
	[2, -2],
	[-3, 2],
	[4, 0],
	[-1, -1],
];

function formatNumber(index: number) {
	return String(index + 1).padStart(2, "0");
}

function stampStyle(index: number): CSSProperties {
	const angle = STAMP_ANGLES[index % STAMP_ANGLES.length];
	const [x, y] = STAMP_SHIFTS[index % STAMP_SHIFTS.length];
	return { rotate: `${angle}deg`, translate: `${x}px ${y}px` };
}

type VerifiedStampProps = {
	index: number;
	label: string;
	date?: string;
};

function VerifiedStamp({ index, label, date }: VerifiedStampProps) {
	const { ref, inView } = useInView<HTMLSpanElement>();

	return (
		<span
			ref={ref}
			style={stampStyle(index)}
			className={`inline-flex shrink-0 flex-col items-center whitespace-nowrap border-[1.5px] border-brand-amber bg-brand-charcoal/75 px-2 py-1 font-mono text-[11px] uppercase leading-tight tracking-[0.15em] text-brand-amber outline outline-offset-2 outline-brand-amber transition delay-150 duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:scale-100 motion-reduce:opacity-100 motion-reduce:transition-none ${
				inView ? "scale-100 opacity-100" : "scale-[1.8] opacity-0"
			}`}
		>
			<span>✓ {label}</span>
			{date && (
				<span className="tracking-[0.2em] text-brand-amber/80">{date}</span>
			)}
		</span>
	);
}

type StatusTagProps = {
	index: number;
	state: ClaimState;
	label: string;
	date?: string;
};

function StatusTag({ index, state, label, date }: StatusTagProps) {
	if (state === "verified")
		return <VerifiedStamp index={index} label={label} date={date} />;

	const available = state === "available";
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
			className="block font-display text-[clamp(8rem,14vw,13rem)] font-medium leading-[0.8] tracking-tighter text-transparent [-webkit-text-stroke:2px_var(--color-brand-lime)]"
		>
			{scrambled}
		</span>
	);
}

type ClaimDetailProps = {
	slug: string;
	meta?: ClaimMeta;
	onRun: () => void;
};

function ClaimDetail({ slug, meta, onRun }: ClaimDetailProps) {
	const { t, i18n } = useTranslation();
	const { profile, constructionMode } = useExperience();
	const links = meta?.status === "available" ? meta.links : undefined;
	const analogyKey = `claims.${slug}.analogy`;

	return (
		<div className="space-y-5">
			<p className="max-w-md leading-relaxed text-brand-mist">
				{t(`claims.${slug}.method`, { context: profile ?? undefined })}
			</p>
			{constructionMode && i18n.exists(analogyKey) && (
				<p className="max-w-md border-l-2 border-brand-amber pl-4 leading-relaxed text-brand-ivory/85">
					<span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-brand-amber">
						{t("claimsSection.analogyLabel")}
					</span>
					{t(analogyKey)}
				</p>
			)}
			{meta && (
				<p className="font-mono text-[11px] leading-relaxed tracking-[0.2em] text-brand-ivory/70">
					{meta.stack}
				</p>
			)}
			{links ? (
				<div className="flex flex-wrap items-center gap-x-5 gap-y-3">
					{links.run.startsWith("/") ? (
						<Link
							href={`/${i18n.language}${links.run}`}
							className="rounded-full bg-brand-lime px-5 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-brand-charcoal transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime"
						>
							{t("claimsSection.run")} →
						</Link>
					) : (
						<a
							href={links.run}
							target="_blank"
							rel="noreferrer"
							onClick={onRun}
							className="rounded-full bg-brand-lime px-5 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-brand-charcoal transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime"
						>
							{t("claimsSection.run")} →
						</a>
					)}
					{(["code", "endpoint", "test"] as const).map((key) =>
						links[key] ? (
							<a
								key={key}
								href={links[key]}
								target="_blank"
								rel="noreferrer"
								className="font-mono text-xs uppercase tracking-[0.2em] text-brand-ivory underline decoration-brand-line underline-offset-4 transition-colors hover:decoration-brand-lime focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime"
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
	const { t, i18n } = useTranslation();
	const { profile, verified, verifiedAt, markVerified } = useExperience();
	const ordered = [...claims].sort((a, b) => a.ordem - b.ordem);
	const [open, setOpen] = useState<string | null>(null);
	const [showComing, setShowComing] = useState(false);
	const [focused, setFocused] = useState<string | null>(
		ordered[0]?.slug ?? null,
	);
	const pendingRef = useRef<string | null>(null);
	const markVerifiedRef = useRef(markVerified);

	const dateFormatter = useMemo(
		() =>
			new Intl.DateTimeFormat(i18n.language, {
				day: "2-digit",
				month: "2-digit",
				year: "2-digit",
			}),
		[i18n.language],
	);

	const focusedIndex = ordered.findIndex((claim) => claim.slug === focused);
	const focusedClaim = focusedIndex >= 0 ? ordered[focusedIndex] : undefined;

	useEffect(() => {
		markVerifiedRef.current = markVerified;
	});

	useEffect(() => {
		let timer: number | undefined;

		function handleReturn() {
			const slug = pendingRef.current;
			if (document.visibilityState !== "visible" || !slug) return;
			pendingRef.current = null;
			setOpen((current) => (current === slug ? null : current));
			timer = window.setTimeout(
				() => markVerifiedRef.current(slug),
				COLLAPSE_DELAY,
			);
		}

		document.addEventListener("visibilitychange", handleReturn);
		window.addEventListener("focus", handleReturn);
		return () => {
			document.removeEventListener("visibilitychange", handleReturn);
			window.removeEventListener("focus", handleReturn);
			window.clearTimeout(timer);
		};
	}, []);

	function stateOf(slug: string): ClaimState {
		if (verified.includes(slug)) return "verified";
		return CLAIM_META[slug]?.status ?? "soon";
	}

	function dateOf(slug: string): string | undefined {
		const at = verifiedAt[slug];
		if (!at) return undefined;
		const date = new Date(at);
		return Number.isNaN(date.getTime())
			? undefined
			: dateFormatter.format(date);
	}

	function toggle(slug: string) {
		setFocused(slug);
		setOpen((current) => (current === slug ? null : slug));
	}

	function runLater(slug: string) {
		pendingRef.current = slug;
	}

	const compact = profile === "quick";
	const entries = ordered.map((claim, index) => ({ claim, index }));
	const ready = entries.filter(({ claim }) => stateOf(claim.slug) !== "soon");
	const coming = entries.filter(({ claim }) => stateOf(claim.slug) === "soon");

	function renderItem({ claim, index }: { claim: Claim; index: number }) {
		const meta = CLAIM_META[claim.slug];
		const state = stateOf(claim.slug);
		const stateLabel = t(`claimsSection.status.${state}`);
		const date = dateOf(claim.slug);
		const isOpen = open === claim.slug;
		const isFocused = focused === claim.slug;
		const isStamped = state === "verified" && !isOpen;
		const buttonId = `claim-${claim.slug}`;
		const regionId = `claim-${claim.slug}-detail`;
		const title = t(`claims.${claim.slug}.title`, {
			defaultValue: claim.titulo,
		});

		return (
			<li
				key={claim.slug}
				className={`bleed-x relative border-t border-brand-line transition-colors duration-300 md:-mx-4 md:px-4 ${
					isOpen ? "bg-brand-graphite" : ""
				} ${isFocused ? "lg:bg-brand-graphite" : "lg:bg-transparent"}`}
			>
				{state === "verified" && (
					<span
						aria-hidden
						className={`pointer-events-none absolute top-8 right-12 z-10 -translate-y-1/2 transition-opacity duration-300 motion-reduce:transition-none md:hidden ${
							isOpen ? "opacity-0" : "opacity-100"
						}`}
					>
						<VerifiedStamp index={index} label={stateLabel} date={date} />
					</span>
				)}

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
							isOpen ? "text-brand-lime" : "text-brand-mist"
						} ${isFocused ? "lg:text-brand-lime" : "lg:text-brand-mist"}`}
					>
						{formatNumber(index)}
					</span>

					<span className="flex min-w-0 flex-1 items-center gap-4">
						<span
							className={`min-w-0 flex-1 break-words font-display text-lg font-medium uppercase leading-tight tracking-tight decoration-2 underline-offset-4 transition duration-300 group-focus-visible:underline md:text-2xl md:opacity-100 ${
								isOpen ? "text-brand-lime" : ""
							} ${isStamped ? "opacity-30" : "opacity-100"} ${
								isFocused ? "lg:text-brand-lime" : "lg:text-brand-ivory"
							}`}
						>
							{title}
						</span>
						<span className="hidden md:inline-flex">
							<StatusTag
								index={index}
								state={state}
								label={stateLabel}
								date={date}
							/>
						</span>
						<span className="sr-only md:hidden">
							{stateLabel}
							{date ? ` ${date}` : ""}
						</span>
					</span>

					<span className="flex shrink-0 items-center gap-3 pt-0.5 md:pt-0">
						{state !== "verified" && (
							<span
								aria-hidden
								className={`font-mono text-xs md:hidden ${
									state === "available" ? "text-brand-amber" : "text-brand-mist"
								}`}
							>
								{state === "available" ? "●" : "○"}
							</span>
						)}
						<span
							aria-hidden
							className={`font-mono text-lg transition duration-300 motion-reduce:transition-none lg:hidden ${
								isOpen ? "rotate-45 text-brand-lime" : "text-brand-mist"
							}`}
						>
							+
						</span>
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
							<ClaimDetail
								slug={claim.slug}
								meta={meta}
								onRun={() => runLater(claim.slug)}
							/>
						</div>
					</div>
				</div>
			</li>
		);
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
					{t("claimsSection.title", { count: ordered.length })}{" "}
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
					<li>
						<span aria-hidden className="text-brand-amber">
							●
						</span>{" "}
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

			<div className="mt-(--space-block) lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
				<div>
					{compact && (
						<p className="mb-4 font-mono text-xs uppercase tracking-[0.3em] text-brand-amber">
							{t("claimsSection.startHere", { count: ready.length })}
						</p>
					)}
					<ol className={compact ? "" : "border-b border-brand-line"}>
						{(compact ? ready : entries).map(renderItem)}
					</ol>
					{compact && coming.length > 0 && (
						<div className="border-b border-brand-line">
							<button
								type="button"
								aria-expanded={showComing}
								aria-controls="claims-coming"
								onClick={() => setShowComing((value) => !value)}
								className="my-4 flex w-full items-center justify-between rounded border border-dashed border-brand-line px-4 py-3 font-mono text-xs uppercase tracking-[0.2em] text-brand-mist transition-colors hover:border-brand-amber hover:text-brand-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime"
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
								<ol className="overflow-hidden">{coming.map(renderItem)}</ol>
							</div>
						</div>
					)}
				</div>

				<aside aria-live="polite" className="hidden lg:block">
					<div className="sticky top-24">
						{focusedClaim && (
							<div
								key={focusedClaim.slug}
								className="space-y-6 transition duration-500 starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none"
							>
								<BigNumber value={formatNumber(focusedIndex)} />
								<div className="flex flex-wrap items-center gap-5">
									<h3 className="font-display text-3xl font-medium uppercase leading-tight tracking-tight">
										{t(`claims.${focusedClaim.slug}.title`, {
											defaultValue: focusedClaim.titulo,
										})}
									</h3>
									<StatusTag
										index={focusedIndex}
										state={stateOf(focusedClaim.slug)}
										label={t(
											`claimsSection.status.${stateOf(focusedClaim.slug)}`,
										)}
										date={dateOf(focusedClaim.slug)}
									/>
								</div>
								<ClaimDetail
									slug={focusedClaim.slug}
									meta={CLAIM_META[focusedClaim.slug]}
									onRun={() => runLater(focusedClaim.slug)}
								/>
							</div>
						)}
					</div>
				</aside>
			</div>
		</section>
	);
}
