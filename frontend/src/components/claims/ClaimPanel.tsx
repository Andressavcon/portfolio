"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";

import { useExperience } from "@/components/experience/ExperienceProvider";
import type { ClaimEntry } from "@/lib/claims";

import { ApiProof } from "./proofs/ApiProof";
import { FrontEndProof } from "./proofs/FrontEndProof";
import { StackProof } from "./proofs/StackProof";
import { QueueProof } from "./proofs/QueueProof";

type ClaimPanelProps = {
	entry: ClaimEntry;
	onRun: () => void;
};

const runClass =
	"rounded-full bg-brand-amber px-5 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-brand-charcoal transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber";
const linkClass =
	"font-mono text-xs uppercase tracking-[0.2em] text-brand-ivory underline decoration-brand-line underline-offset-4 transition-colors hover:decoration-brand-amber focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber";

function Proof({ entry }: { entry: ClaimEntry }) {
	const { slug } = entry.claim;
	const endpoint = entry.meta?.links?.endpoint;
	if (slug === "api-rest" && endpoint) return <ApiProof url={endpoint} />;
	if (slug === "fila-estados") return <QueueProof slug={slug} />;
	if (slug === "front-end") return <FrontEndProof />;
	return entry.meta ? <StackProof stack={entry.meta.stack} /> : null;
}

export function ClaimPanel({ entry, onRun }: ClaimPanelProps) {
	const { t, i18n } = useTranslation();
	const { profile } = useExperience();
	const { slug } = entry.claim;
	const links = entry.meta?.links;

	return (
		<div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-12">
			<Proof entry={entry} />
			<div className="space-y-5">
				<p className="max-w-md leading-relaxed text-brand-mist">
					{t(`claims.${slug}.method`, { context: profile ?? undefined })}
				</p>
				{links && (
					<div className="flex flex-wrap items-center gap-x-5 gap-y-3">
						{!links.run ? null : links.run.startsWith("/") ? (
							<Link href={`/${i18n.language}${links.run}`} className={runClass}>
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
		</div>
	);
}
