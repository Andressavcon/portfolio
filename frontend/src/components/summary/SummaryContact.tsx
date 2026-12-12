"use client";

import { useTranslation } from "react-i18next";

import { Arrow } from "@/components/icons/Arrow";
import { CONTACT } from "@/lib/contact";

const LINK =
	"inline-flex min-h-11 items-center gap-2 font-mono text-xs tracking-[0.2em] text-brand-ivory uppercase transition-colors hover:text-brand-amber focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber";

export function SummaryContact() {
	const { t } = useTranslation();

	const external = [
		{ label: "LinkedIn", href: CONTACT.linkedin },
		{ label: "GitHub", href: CONTACT.github },
	];

	return (
		<div className="mt-10">
			<h2 className="font-mono text-[11px] tracking-[0.2em] text-brand-mist uppercase md:text-xs">
				{t("summary.contactTitle")}
			</h2>
			<ul className="mt-2 flex flex-wrap gap-x-8">
				<li>
					<a href={`mailto:${CONTACT.email}`} className={LINK}>
						{t("contact.email")}
						<span aria-hidden>→</span>
					</a>
				</li>
				{external.map((link) => (
					<li key={link.label}>
						<a
							href={link.href}
							target="_blank"
							rel="noreferrer"
							aria-label={`${link.label}, ${t("contact.opensNewTab")}`}
							className={LINK}
						>
							{link.label}
							<Arrow direction="up-right" />
						</a>
					</li>
				))}
			</ul>
		</div>
	);
}
