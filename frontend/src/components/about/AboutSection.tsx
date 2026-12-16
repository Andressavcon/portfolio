"use client";

import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import { RESUME_PATH } from "@/lib/career";

type Milestone = {
	id: string;
	dates: string[];
	named?: boolean;
	live?: boolean;
};

const MILESTONES: Milestone[] = [
	{ id: "civil", dates: ["2015", "2019"] },
	{ id: "structural", dates: ["2020", "2022"] },
	{ id: "firstCode", dates: ["2022"] },
	{ id: "weg", dates: ["2024-11"], named: true, live: true },
];

export function AboutSection({ years }: { years: number }) {
	const { t } = useTranslation();

	return (
		<section
			aria-labelledby="about-title"
			className="shell text-brand-charcoal"
		>
			<p className="font-mono text-xs uppercase tracking-[0.3em]">
				{t("about.label")}
			</p>
			<h2 id="about-title" className="about-title mt-4 font-display uppercase">
				{t("about.title")}
			</h2>

			<div className="about-details mt-[clamp(1.25rem,5svh,3.5rem)] grid items-end gap-x-16 gap-y-[clamp(1.25rem,4svh,2.75rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
				<div className="ink-detail" style={{ "--i": 0 } as CSSProperties}>
					<p className="about-bio max-w-[42ch]">
						{t("about.bio", { count: years })}
					</p>
					<a
						href={RESUME_PATH}
						download
						className="mt-[clamp(0.75rem,2.5svh,1.25rem)] inline-flex min-h-11 items-center gap-3 rounded-full bg-brand-charcoal px-6 text-sm font-medium text-brand-amber transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-charcoal"
					>
						{t("about.resume")}
						<span aria-hidden>↓</span>
					</a>
				</div>

				<ol className="about-timeline">
					{MILESTONES.map((milestone, index) => (
						<li
							key={milestone.id}
							className="ink-detail"
							data-live={milestone.live || undefined}
							style={{ "--i": index + 1 } as CSSProperties}
						>
							<p className="font-mono text-[11px] uppercase tracking-[0.12em] opacity-70">
								{milestone.named ? (
									<time dateTime={milestone.dates[0]}>
										{t(`about.timeline.${milestone.id}.date`)}
									</time>
								) : (
									milestone.dates.map((date, dateIndex) => (
										<span key={date}>
											{dateIndex > 0 && "–"}
											<time dateTime={date}>{date}</time>
										</span>
									))
								)}
							</p>
							<p className="mt-1 font-medium leading-snug">
								{t(`about.timeline.${milestone.id}.text`)}
							</p>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}
