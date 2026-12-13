"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { claimProgress } from "@/lib/claims";
import {
	CONSTRUCTION,
	nextDelivery,
	sumHours,
	timeUntil,
	type StageStatus,
} from "@/lib/construction";
import { useMinute } from "@/lib/useMinute";

export const PLATE_ID = "construction-plate";
const STRIPES =
	"repeating-linear-gradient(-45deg, var(--color-brand-charcoal) 0 6px, var(--color-brand-amber) 6px 12px)";
const STATUS_ICON: Record<StageStatus, string> = {
	done: "✓",
	doing: "◐",
	todo: "○",
};

const CLAIMS = claimProgress();

function Label({ children }: { children: ReactNode }) {
	return (
		<p className="font-mono text-[11px] tracking-[0.15em] text-brand-mist uppercase">
			{children}
		</p>
	);
}

export function ConstructionPlate() {
	const { t, i18n } = useTranslation();
	const minute = useMinute();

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
			<div
				id={PLATE_ID}
				popover="auto"
				role="dialog"
				aria-labelledby={`${PLATE_ID}-title`}
				className="fixed inset-auto top-[calc(var(--pill-bottom)+0.5rem)] left-[calc(50%-min(10rem,50vw-1rem))] m-0 max-h-[min(34rem,calc(100dvh-var(--pill-bottom)-1.5rem))] w-[min(20rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain [scrollbar-color:var(--color-brand-line)_transparent] [scrollbar-width:thin] rounded-xl border border-brand-line bg-brand-graphite p-0 text-brand-ivory shadow-2xl shadow-black/60 backdrop:bg-brand-charcoal/70 backdrop:backdrop-blur-sm"
			>
				<div aria-hidden className="h-2" style={{ backgroundImage: STRIPES }} />

				<div className="flex items-start justify-between gap-3 px-4 pt-3">
					<div>
						<h2
							id={`${PLATE_ID}-title`}
							className="font-display text-base font-medium tracking-tight uppercase"
						>
							{t("construction.title")}
						</h2>
						<p className="mt-1 font-mono text-[11px] tracking-[0.15em] text-brand-amber uppercase">
							{t("construction.claimsLive")} · {CLAIMS.live}/{CLAIMS.total}
						</p>
						<p className="mt-0.5 text-xs text-brand-mist">
							{t("construction.owner")}: {t("construction.ownerName")}
						</p>
					</div>
					<button
						type="button"
						popoverTarget={PLATE_ID}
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
