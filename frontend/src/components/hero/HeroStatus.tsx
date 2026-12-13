"use client";

import { useTranslation } from "react-i18next";

import { LiveDot } from "@/components/claims/LiveDot";
import { useLiveProbe } from "@/components/claims/useLiveProbe";
import { CLAIM_META } from "@/lib/claims";
import { deployAge } from "@/lib/deployAge";
import { useMinute } from "@/lib/useMinute";

const API_URL = CLAIM_META["api-rest"].links?.endpoint ?? "";
const BUILT_AT = process.env.NEXT_PUBLIC_BUILT_AT;

export function HeroStatus() {
	const { t, i18n } = useTranslation();
	const { result, slow } = useLiveProbe(API_URL, API_URL !== "");
	const minute = useMinute();
	const deploy =
		minute === null
			? null
			: deployAge(BUILT_AT, new Date(minute * 60_000), i18n.language);

	return (
		<p className="mt-5 flex min-h-5 flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-brand-mist">
			<span aria-live="polite" className="inline-flex items-center gap-2">
				{result === null ? (
					<span className="motion-safe:animate-pulse">
						{t(
							slow
								? "claimsSection.proof.waking"
								: "claimsSection.proof.calling",
						)}
					</span>
				) : result.kind === "ok" ? (
					<>
						<LiveDot />
						<span className="text-brand-ivory">
							{t("home.apiUp", { ms: result.ms })}
						</span>
					</>
				) : (
					t("claimsSection.proof.down")
				)}
			</span>
			{deploy && (
				<>
					<span aria-hidden>·</span>
					<span>{t("home.deploy", { when: deploy })}</span>
				</>
			)}
		</p>
	);
}
