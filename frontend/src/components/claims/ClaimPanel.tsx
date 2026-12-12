"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";

import { useExperience } from "@/components/experience/ExperienceProvider";
import type { ClaimEntry } from "@/lib/claims";

import { ApiProof } from "./proofs/ApiProof";
import { FrontEndProof } from "./proofs/FrontEndProof";
import { StackProof } from "./proofs/StackProof";

type ClaimPanelProps = {
	entry: ClaimEntry;
	titleId: string;
	verified: boolean;
	replaceOnRun?: boolean;
	onRun: () => void;
	onLeave?: () => void;
};

const runClass =
	"rounded-full bg-brand-lime px-5 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-brand-charcoal transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime";
const linkClass =
	"font-mono text-xs uppercase tracking-[0.2em] text-brand-ivory underline decoration-brand-line underline-offset-4 transition-colors hover:decoration-brand-lime focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime";

function Proof({ entry }: { entry: ClaimEntry }) {
	const { slug } = entry.claim;
	const endpoint = entry.meta?.links?.endpoint;
	if (slug === "api-rest" && endpoint) return <ApiProof url={endpoint} />;
	if (slug === "front-end") return <FrontEndProof />;
	return entry.meta ? <StackProof stack={entry.meta.stack} /> : null;
}

export function ClaimPanel({
	entry,
	titleId,
	verified,
	replaceOnRun = false,
	onRun,
	onLeave,
}: ClaimPanelProps) {
	const { t, i18n } = useTranslation();
	const { profile } = useExperience();
	const { slug, titulo } = entry.claim;
	const links = entry.meta?.links;

	return (
		<div className="space-y-5">
			<p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.25em] text-brand-mist">
				<span>{t("claimsSection.number", { number: entry.number })}</span>
				{verified && (
					<span className="rounded border border-brand-amber/70 px-1.5 py-0.5 text-brand-amber">
						{t("claimsSection.status.verified")} ✓
					</span>
				)}
			</p>
			<h3
				id={titleId}
				className="font-display text-2xl font-medium uppercase leading-tight tracking-tight lg:text-3xl"
			>
				{t(`claims.${slug}.title`, { defaultValue: titulo })}
			</h3>
			<p className="max-w-md leading-relaxed text-brand-mist">
				{t(`claims.${slug}.method`, { context: profile ?? undefined })}
			</p>
			<Proof entry={entry} />
			{links && (
				<div className="flex flex-wrap items-center gap-x-5 gap-y-3">
					{links.run.startsWith("/") ? (
						<Link
							href={`/${i18n.language}${links.run}`}
							replace={replaceOnRun}
							onClick={onLeave}
							className={runClass}
						>
							{t("claimsSection.run")} →
						</Link>
					) : (
						<a
							href={links.run}
							target="_blank"
							rel="noreferrer"
							onClick={onRun}
							className={runClass}
						>
							{t("claimsSection.run")} →
						</a>
					)}
					{(["code", "test"] as const).map((key) =>
						links[key] ? (
							<a
								key={key}
								href={links[key]}
								target="_blank"
								rel="noreferrer"
								className={linkClass}
							>
								{t(`claimsSection.${key}`)}
							</a>
						) : null,
					)}
				</div>
			)}
		</div>
	);
}
