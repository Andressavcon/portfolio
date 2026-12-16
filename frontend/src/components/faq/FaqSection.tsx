"use client";

import { useTranslation } from "react-i18next";

type FaqItem = {
	q: string;
	a: string;
};

export function FaqSection() {
	const { t } = useTranslation();
	const raw: unknown = t("faq.items", { returnObjects: true });
	const items = Array.isArray(raw) ? (raw as FaqItem[]) : [];

	return (
		<section
			aria-labelledby="faq-title"
			className="shell grid gap-10 py-(--space-block) lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16"
		>
			<div>
				<p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-mist">
					{t("faq.label")}
				</p>
				<h2
					id="faq-title"
					className="mt-3 font-display text-display-t font-bold uppercase tracking-tight text-balance"
				>
					{t("faq.title")}
				</h2>
			</div>

			<div className="border-t border-brand-line">
				{items.map((item, index) => (
					<details
						key={item.q}
						open={index === 0}
						className="group border-b border-brand-line"
					>
						<summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-base font-medium transition-colors hover:text-brand-amber focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber md:text-lg [&::-webkit-details-marker]:hidden">
							{item.q}
							<span
								aria-hidden
								className="font-mono text-2xl leading-none text-brand-amber transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none"
							>
								+
							</span>
						</summary>
						<p className="max-w-[60ch] pb-6 leading-relaxed text-brand-mist">
							{item.a}
						</p>
					</details>
				))}
			</div>
		</section>
	);
}
