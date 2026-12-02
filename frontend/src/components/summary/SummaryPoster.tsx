"use client";

import { useTranslation } from "react-i18next";

import { CAREER } from "@/lib/career";

const RESUME_PATH = "/curriculo-andressa-vargas-conrado.pdf";

type PosterLine = {
	title: string;
	detail: string;
	accent?: boolean;
};

export function SummaryPoster({ years }: { years: number }) {
	const { t } = useTranslation();

	const lines: PosterLine[] = [
		{
			title: t("summary.years", { count: years }),
			detail: CAREER.company
				? t("summary.roleAt", { company: CAREER.company })
				: t("summary.role"),
		},
		{ title: t("summary.stackTitle"), detail: t("summary.stackDetail") },
		{
			title: t("summary.edgeTitle"),
			detail: t("summary.edgeDetail"),
			accent: true,
		},
	];

	return (
		<div>
			<h1 className="font-mono text-xs tracking-[0.3em] text-brand-amber uppercase">
				{t("summary.eyebrow")}
			</h1>

			<dl className="mt-6 space-y-5 md:mt-8 md:space-y-7">
				{lines.map((line) => (
					<div key={line.title}>
						<dt
							className={`font-display text-display-l leading-none font-medium tracking-tight text-balance uppercase ${
								line.accent ? "text-brand-amber" : ""
							}`}
						>
							{line.title}
						</dt>
						<dd className="mt-2 font-mono text-[11px] tracking-[0.2em] text-brand-mist uppercase md:text-xs">
							{line.detail}
						</dd>
					</div>
				))}
			</dl>

			<p className="mt-8 max-w-[34ch] font-serif text-lede text-brand-mist italic md:mt-10">
				{t("summary.quote")}
			</p>

			<a
				href={RESUME_PATH}
				download
				className="mt-8 inline-flex min-h-11 items-center gap-3 rounded-lg bg-brand-amber px-6 py-3 text-base font-medium text-brand-charcoal transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
			>
				{t("summary.download")}
				<span aria-hidden>↓</span>
			</a>
		</div>
	);
}
