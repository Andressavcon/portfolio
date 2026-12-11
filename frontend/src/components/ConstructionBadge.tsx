"use client";

import { usePathname } from "next/navigation";
import {
	useEffect,
	useState,
	useSyncExternalStore,
	type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";

import { CLAIM_META } from "@/lib/claims";
import {
	CONSTRUCTION,
	nextDelivery,
	sumHours,
	timeUntil,
	type StageStatus,
} from "@/lib/construction";

const PANEL_ID = "construction-plate";
const CHIP_ID = "construction-chip";
const STRIPES =
	"repeating-linear-gradient(-45deg, var(--color-brand-charcoal) 0 6px, var(--color-brand-amber) 6px 12px)";
const STATUS_ICON: Record<StageStatus, string> = {
	done: "✓",
	doing: "◐",
	todo: "○",
};

const claimMeta = Object.values(CLAIM_META);
const CLAIMS_LIVE = claimMeta.filter(
	(meta) => meta.status === "available",
).length;
const CLAIMS_TOTAL = claimMeta.length;

function subscribeClock(onTick: () => void) {
	const id = window.setInterval(onTick, 30_000);
	return () => window.clearInterval(id);
}
const getMinute = () => Math.floor(Date.now() / 60_000);
const getServerMinute = () => null;

function Label({ children }: { children: ReactNode }) {
	return (
		<p className="font-mono text-[11px] tracking-[0.15em] text-brand-mist uppercase">
			{children}
		</p>
	);
}

function BadgeFace({
	children,
	stripe,
	padding,
}: {
	children: ReactNode;
	stripe: string;
	padding: string;
}) {
	return (
		<>
			<span
				aria-hidden
				className={`w-full ${stripe}`}
				style={{ backgroundImage: STRIPES }}
			/>
			<span className={`flex items-center gap-2 ${padding}`}>
				<span
					aria-hidden
					className="h-2 w-2 rounded-full bg-brand-charcoal motion-safe:animate-pulse"
				/>
				{children}
				<span
					aria-hidden
					className="ml-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-charcoal text-brand-amber"
				>
					<svg
						viewBox="0 0 16 16"
						className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
						fill="none"
						stroke="currentColor"
						strokeWidth="2.5"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path d="M4.5 11.5l7-7M6 4.5h5.5V10" />
					</svg>
				</span>
			</span>
			<span
				aria-hidden
				className={`w-full ${stripe}`}
				style={{ backgroundImage: STRIPES }}
			/>
		</>
	);
}

export function ConstructionChip() {
	const { t } = useTranslation();

	return (
		<button
			id={CHIP_ID}
			type="button"
			popoverTarget={PANEL_ID}
			className="group relative flex flex-col overflow-hidden rounded-md bg-brand-amber font-mono text-[10px] font-bold tracking-[0.15em] text-brand-charcoal uppercase transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber after:absolute after:-inset-2 after:content-[''] print:hidden md:text-[11px]"
		>
			<BadgeFace stripe="h-1" padding="px-2.5 py-1">
				{t("construction.badgeShort")} · {CLAIMS_LIVE}/{CLAIMS_TOTAL}
			</BadgeFace>
		</button>
	);
}

const FOCUS_PAGE = /\/raio-x\/?$/;

function useFloatingVisible() {
	const pathname = usePathname();
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const chip = document.getElementById(CHIP_ID);
		if (!chip || typeof IntersectionObserver === "undefined") {
			const frame = window.requestAnimationFrame(() => setVisible(true));
			return () => window.cancelAnimationFrame(frame);
		}
		const observer = new IntersectionObserver(([entry]) =>
			setVisible(!entry.isIntersecting),
		);
		observer.observe(chip);
		return () => observer.disconnect();
	}, [pathname]);

	return visible && !FOCUS_PAGE.test(pathname ?? "");
}

export function ConstructionBadge() {
	const { t, i18n } = useTranslation();
	const minute = useSyncExternalStore(
		subscribeClock,
		getMinute,
		getServerMinute,
	);
	const floatingVisible = useFloatingVisible();

	const { stages, startedAt, finishMonth } = CONSTRUCTION;
	const { total, done, doing } = sumHours(stages);
	const percent = Math.round((done / total) * 100);
	const next = nextDelivery(stages);
	const remaining =
		next?.due && minute !== null
			? timeUntil(next.due, new Date(minute * 60_000))
			: null;

	const started = new Intl.DateTimeFormat(i18n.language, {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
	}).format(new Date(`${startedAt}T00:00:00`));
	const finish = new Intl.DateTimeFormat(i18n.language, {
		month: "short",
		year: "numeric",
	}).format(new Date(`${finishMonth}-01T00:00:00`));

	return (
		<>
			<button
				type="button"
				popoverTarget={PANEL_ID}
				inert={!floatingVisible}
				aria-hidden={!floatingVisible}
				className={`group fixed right-4 bottom-4 z-40 flex flex-col overflow-hidden rounded-lg bg-brand-amber font-mono text-[11px] font-bold tracking-[0.15em] text-brand-charcoal uppercase shadow-lg shadow-black/40 transition duration-300 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber motion-reduce:transition-none print:hidden md:right-6 md:bottom-6 ${
					floatingVisible
						? "translate-y-0 opacity-100"
						: "pointer-events-none translate-y-4 opacity-0"
				}`}
			>
				<BadgeFace stripe="h-1.5" padding="min-h-9 px-3">
					<span className="md:hidden">{t("construction.badgeShort")}</span>
					<span className="hidden md:inline">{t("construction.badge")}</span>
					<span>
						· {CLAIMS_LIVE}/{CLAIMS_TOTAL}
					</span>
				</BadgeFace>
			</button>

			<div
				id={PANEL_ID}
				popover="auto"
				role="dialog"
				aria-labelledby={`${PANEL_ID}-title`}
				className="fixed inset-auto right-4 bottom-20 m-0 max-h-[min(34rem,calc(100dvh-7rem))] w-[min(20rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain [scrollbar-color:var(--color-brand-line)_transparent] [scrollbar-width:thin] rounded-xl border border-brand-line bg-brand-graphite p-0 text-brand-ivory shadow-2xl shadow-black/60 backdrop:bg-brand-charcoal/70 backdrop:backdrop-blur-sm md:right-6 md:bottom-24"
			>
				<div aria-hidden className="h-2" style={{ backgroundImage: STRIPES }} />

				<div className="flex items-start justify-between gap-3 px-4 pt-3">
					<div>
						<h2
							id={`${PANEL_ID}-title`}
							className="font-display text-base font-medium tracking-tight uppercase"
						>
							{t("construction.title")}
						</h2>
						<p className="mt-0.5 text-xs text-brand-mist">
							{t("construction.owner")}: {t("construction.ownerName")}
						</p>
					</div>
					<button
						type="button"
						popoverTarget={PANEL_ID}
						popoverTargetAction="hide"
						aria-label={t("construction.close")}
						className="-mt-1 -mr-2 flex h-11 w-11 shrink-0 items-center justify-center text-brand-mist transition-colors hover:text-brand-ivory focus-visible:outline-2 focus-visible:outline-brand-amber"
					>
						<span aria-hidden>✕</span>
					</button>
				</div>

				<div className="px-4 pt-4">
					<div className="flex items-baseline justify-between">
						<Label>{t("construction.progress")}</Label>
						<span className="font-mono text-xs">
							{percent}% · {done}/{total} h
						</span>
					</div>
					<div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-brand-line">
						<span
							className="bg-brand-amber"
							style={{ width: `${(done / total) * 100}%` }}
						/>
						<span
							className="bg-brand-amber/40"
							style={{ width: `${(doing / total) * 100}%` }}
						/>
					</div>
				</div>

				{next && (
					<div className="mx-4 mt-4 rounded-lg border border-brand-line p-3">
						<Label>{t("construction.next")}</Label>
						<p className="mt-1 text-sm">
							{t(`construction.stages.${next.id}`)}
						</p>
						{remaining && (
							<p className="mt-1 font-display text-3xl leading-none font-medium text-brand-amber">
								{t("construction.countdown", remaining)}
							</p>
						)}
					</div>
				)}

				<dl className="mt-4 grid grid-cols-2 border-t border-brand-line">
					<div className="border-r border-brand-line px-4 py-2">
						<dt>
							<Label>{t("construction.startedAt")}</Label>
						</dt>
						<dd className="mt-0.5 text-sm">{started}</dd>
					</div>
					<div className="px-4 py-2">
						<dt>
							<Label>{t("construction.finish")}</Label>
						</dt>
						<dd className="mt-0.5 text-sm">{finish}</dd>
					</div>
				</dl>

				<details className="group border-t border-brand-line">
					<summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-4 font-mono text-[11px] tracking-[0.15em] text-brand-mist uppercase hover:text-brand-ivory">
						{t("construction.allStages")}
						<span
							aria-hidden
							className="text-base transition-transform group-open:rotate-45"
						>
							+
						</span>
					</summary>
					<ul className="px-4 pb-3">
						{stages.map((stage) => (
							<li
								key={stage.id}
								className={`flex items-baseline justify-between gap-3 py-1 text-sm ${
									stage.status === "todo" ? "text-brand-mist" : ""
								}`}
							>
								<span className="flex items-baseline gap-2">
									<span
										aria-hidden
										className={
											stage.status === "todo" ? "" : "text-brand-amber"
										}
									>
										{STATUS_ICON[stage.status]}
									</span>
									{t(`construction.stages.${stage.id}`)}
									{stage.status === "doing" && (
										<span className="sr-only">({t("construction.doing")})</span>
									)}
								</span>
								<span className="font-mono text-xs whitespace-nowrap">
									{stage.hours} h
								</span>
							</li>
						))}
					</ul>
				</details>

				<div aria-hidden className="h-2" style={{ backgroundImage: STRIPES }} />
			</div>
		</>
	);
}
