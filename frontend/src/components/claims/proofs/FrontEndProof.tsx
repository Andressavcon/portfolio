"use client";

import { useTranslation } from "react-i18next";

import { XrayButton } from "@/components/xray/XrayButton";
import { XRAY_COLORS, XRAY_SHAPES, XRAY_SIZES } from "@/lib/xray";

import { ProofBox } from "./ProofBox";

export function FrontEndProof() {
	const { t } = useTranslation();

	return (
		<ProofBox label={t("claimsSection.proof.label")}>
			<div className="flex flex-col items-center gap-4 py-3">
				<XrayButton
					faceClassName="text-sm"
					state={{
						color: XRAY_COLORS[1],
						shape: XRAY_SHAPES[1],
						size: XRAY_SIZES[0],
						text: t("xray.defaultText"),
						depth: true,
						tweaks: {},
					}}
				/>
				<p className="font-mono text-[11px] text-brand-mist">
					{t("claimsSection.proof.press")}
				</p>
			</div>
		</ProofBox>
	);
}
