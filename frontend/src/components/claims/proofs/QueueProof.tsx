"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { useExperience } from "@/components/experience/ExperienceProvider";
import { MAX_ATTEMPTS } from "@/lib/jobs";
import { useJob } from "@/lib/useJob";

import { JobDiagram } from "./JobDiagram";
import { ProofBox } from "./ProofBox";

const RETRY_SECONDS = 4;

const buttonClass =
	"min-h-11 rounded-full border px-4 font-mono text-xs transition-opacity aria-disabled:cursor-not-allowed aria-disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber";

function RetryCountdown() {
	const { t } = useTranslation();
	const [seconds, setSeconds] = useState(RETRY_SECONDS);

	useEffect(() => {
		const timer = setInterval(
			() => setSeconds((current) => Math.max(1, current - 1)),
			1000,
		);
		return () => clearInterval(timer);
	}, []);

	return (
		<span className="text-brand-amber">{t("queue.retryIn", { seconds })}</span>
	);
}

export function QueueProof({ slug }: { slug: string }) {
	const { t } = useTranslation();
	const { markVerified } = useExperience();
	const { phase, trail, run } = useJob();
	const last = trail.at(-1);
	const busy = phase === "sending" || phase === "running";
	const stopped = phase === "limited" || phase === "down";
	const message =
		phase === "running" || phase === "finished"
			? t(`queue.hint.${last?.status}`)
			: t(`queue.${phase}`);

	useEffect(() => {
		if (phase === "finished") markVerified(slug);
	}, [phase, markVerified, slug]);

	return (
		<ProofBox
			live={busy}
			label={t(busy ? "claimsSection.proof.live" : "claimsSection.proof.label")}
		>
			<div className="space-y-4">
				<p className="flex min-h-4 justify-between gap-4 font-mono text-xs text-brand-mist">
					<span>
						{last && last.attempt > 0
							? t("queue.attempt", {
									current: last.attempt,
									total: MAX_ATTEMPTS,
								})
							: null}
					</span>
					{phase === "running" && last?.status === "RETRYING" && (
						<RetryCountdown key={last.attempt} />
					)}
				</p>

				<JobDiagram trail={trail} />

				<p
					role="status"
					className={`min-h-12 text-sm leading-relaxed ${stopped ? "text-brand-alert" : "text-brand-ivory"}`}
				>
					{message}
				</p>

				<div className="flex flex-wrap gap-3">
					<button
						type="button"
						aria-disabled={busy}
						onClick={() => run(false)}
						className={`${buttonClass} border-brand-amber bg-brand-amber text-brand-charcoal`}
					>
						{t("queue.send")}
					</button>
					<button
						type="button"
						aria-disabled={busy}
						onClick={() => run(true)}
						className={`${buttonClass} border-brand-alert text-brand-ivory`}
					>
						{t("queue.fail")}
					</button>
				</div>
			</div>
		</ProofBox>
	);
}