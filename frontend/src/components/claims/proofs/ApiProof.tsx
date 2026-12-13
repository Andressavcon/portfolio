"use client";

import { useTranslation } from "react-i18next";

import { endpointPath } from "@/lib/liveProbe";
import { useInView } from "@/lib/useInView";

import { useLiveProbe } from "../useLiveProbe";
import { ProofBox } from "./ProofBox";

export function ApiProof({ url }: { url: string }) {
	const { t } = useTranslation();
	const { ref, inView } = useInView<HTMLDivElement>(0.2);
	const { result, loading, slow, retry } = useLiveProbe(url, inView);
	const live = result?.kind === "ok";
	const failed = result?.kind === "down" || result?.kind === "http";

	return (
		<div ref={ref}>
			<ProofBox
				label={
					live ? t("claimsSection.proof.live") : t("claimsSection.proof.label")
				}
				live={live}
			>
				<div aria-live="polite" className="space-y-3 font-mono text-xs">
					<p className="flex flex-wrap items-center gap-x-2 text-brand-mist">
						<a
							href={url}
							target="_blank"
							rel="noreferrer"
							className="text-brand-ivory underline decoration-brand-line underline-offset-4 transition-colors hover:decoration-brand-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-lime"
						>
							GET {endpointPath(url)}
						</a>
						{result && result.kind !== "down" && (
							<>
								<span aria-hidden>·</span>
								<span className={live ? "text-brand-lime" : "text-brand-alert"}>
									{result.status}
								</span>
								<span aria-hidden>·</span>
								<span>{result.ms}ms</span>
							</>
						)}
					</p>

					{loading && (
						<p className="text-brand-mist motion-safe:animate-pulse">
							{t(
								slow
									? "claimsSection.proof.waking"
									: "claimsSection.proof.calling",
							)}
						</p>
					)}

					{result?.kind === "ok" && (
						<pre className="overflow-hidden text-[11px] leading-relaxed text-brand-ivory/85">
							{result.lines.map((line, index) => (
								<span
									key={index}
									className="block overflow-hidden text-ellipsis whitespace-pre"
								>
									{line}
								</span>
							))}
							{result.more > 0 && (
								<span className="block text-brand-mist">
									{t("claimsSection.proof.more", { count: result.more })}
								</span>
							)}
						</pre>
					)}

					{failed && !loading && (
						<div className="flex flex-wrap items-center gap-x-4 gap-y-2">
							<p className="text-brand-ivory">
								{t("claimsSection.proof.down")}
							</p>
							<button
								type="button"
								onClick={retry}
								className="min-h-8 rounded-full border border-brand-line px-3 uppercase tracking-[0.15em] text-brand-ivory transition-colors hover:border-brand-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-lime"
							>
								{t("claimsSection.proof.retry")}
							</button>
						</div>
					)}
				</div>
			</ProofBox>
		</div>
	);
}
