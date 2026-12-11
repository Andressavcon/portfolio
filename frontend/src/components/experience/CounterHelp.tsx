"use client";

import { useTranslation } from "react-i18next";

import { HelpDrawer } from "@/components/HelpDrawer";

export function CounterHelp() {
	const { t } = useTranslation();

	return (
		<HelpDrawer
			title={t("counterHelp.title")}
			onSite={t("counterHelp.everyday")}
			labels={{
				label: t("help.label"),
				open: t("help.open"),
				close: t("help.close"),
				docs: t("help.docs"),
				comingSoon: t("help.comingSoon"),
				onSite: t("help.everyday"),
			}}
		>
			<p>{t("counterHelp.text1")}</p>
			<p>{t("counterHelp.text2")}</p>
		</HelpDrawer>
	);
}
