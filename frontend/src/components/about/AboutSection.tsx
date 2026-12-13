"use client";

import { useTranslation } from "react-i18next";

import { LiveDot } from "@/components/claims/LiveDot";
import { RESUME_PATH } from "@/lib/career";

type Milestone = {
	id: string;
	dates: string[];
	named?: boolean;
	live?: boolean;
};

const TODAY = (process.env.NEXT_PUBLIC_BUILT_AT ?? "").slice(0, 10);

const MILESTONES: Milestone[] = [
	{ id: "civil", dates: ["2015", "2019"] },
	{ id: "structural", dates: ["2020", "2022"] },
	{ id: "firstCode", dates: ["2022"] },
	{ id: "weg", dates: ["2024-11"], named: true },
	{ id: "today", dates: [TODAY], named: true, live: true },
];

export function AboutSection({ years }: { years: number }) {
	const { t } = useTranslation();

	return (
		<section
			aria-labelledby="about-title"
			className="shell grid gap-x-16 gap-y-(--space-block) pt-(--card-top) pb-(--space-block) lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
		>
			<div className="@container lg:col-start-1 lg:row-start-1">
				<p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-amber">
					02 — {t("about.label")}
				</p>
				<h2
					id="about-title"
					className="mt-4 font-display text-display-m font-medium uppercase tracking-tight text-balance"
				>
					{t("about.title")}
				</h2>
				<p className="mt-6 max-w-xl leading-relaxed text-brand-mist">
					{t("about.bio", { count: years })}
				</p>
			</div>

			<ol className="relative ml-1.5 space-y-7 border-l border-brand-line pl-7 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
				{MILESTONES.map((milestone) => (
					<li key={milestone.id} className="relative">
						<span
							aria-hidden
							className="absolute top-1 -left-[calc(1.75rem+5px)] flex h-2.5 w-2.5 items-center justify-center"
						>
							{milestone.live ? (
								<LiveDot />
							) : (
								<span className="h-2.5 w-2.5 rounded-full border border-brand-mist bg-[#111113]" />
							)}
						</span>
						<p className="font-mono text-xs uppercase tracking-[0.15em] text-brand-mist">
							{milestone.named ? (
								<time dateTime={milestone.dates[0] || undefined}>
									{t(`about.timeline.${milestone.id}.date`)}
								</time>
							) : (
								milestone.dates.map((date, index) => (
									<span key={date}>
										{index > 0 && "–"}
										<time dateTime={date}>{date}</time>
									</span>
								))
							)}
						</p>
						<p
							className={`mt-1 text-base leading-snug md:text-lg ${
								milestone.live ? "text-brand-ivory" : "text-brand-ivory/85"
							}`}
						>
							{t(`about.timeline.${milestone.id}.text`)}
						</p>
					</li>
				))}
			</ol>

			<a
				href={RESUME_PATH}
				download
				className="flex min-h-14 w-full items-center justify-between gap-4 rounded-xl border border-brand-line px-5 py-4 font-mono text-xs uppercase tracking-[0.2em] text-brand-ivory transition-colors hover:border-brand-amber focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber sm:w-fit lg:col-start-1 lg:row-start-2 lg:self-start"
			>
				{t("about.resume")}
				<span aria-hidden className="text-brand-amber">
					↓
				</span>
			</a>
		</section>
	);
}
