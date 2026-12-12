"use client";

import { useTranslation } from "react-i18next";

import { ProofBox } from "./ProofBox";

export function StackProof({ stack }: { stack: string }) {
	const { t } = useTranslation();

	return (
		<ProofBox label={t("claimsSection.proof.stack")}>
			<p className="font-mono text-[11px] leading-relaxed tracking-[0.2em] text-brand-ivory/80">
				{stack}
			</p>
		</ProofBox>
	);
}
