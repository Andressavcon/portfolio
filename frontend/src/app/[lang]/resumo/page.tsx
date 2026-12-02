import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SummaryPoster } from "@/components/summary/SummaryPoster";
import { SummaryProofs } from "@/components/summary/SummaryProofs";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getYearsOfExperience } from "@/lib/careerData";
import { getClaims } from "@/lib/claimsData";
import { SummaryContact } from "@/components/summary/SummaryContact";

export async function generateMetadata({
	params,
}: PageProps<"/[lang]/resumo">): Promise<Metadata> {
	const { lang } = await params;
	if (!hasLocale(lang)) return {};

	const t = await getDictionary(lang);
	return { title: t.summary.metaTitle, description: t.summary.metaDescription };
}

export default async function SummaryPage({
	params,
}: PageProps<"/[lang]/resumo">) {
	const { lang } = await params;
	if (!hasLocale(lang)) notFound();

	const t = await getDictionary(lang);
	const [years, claims] = await Promise.all([
		getYearsOfExperience(),
		getClaims(),
	]);

	return (
		<main className="flex min-h-svh flex-col">
			<header className="shell flex items-center justify-between gap-4 pt-6">
				<Link
					href={`/${lang}`}
					className="font-mono text-xs tracking-[0.2em] text-brand-mist uppercase transition hover:text-brand-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
				>
					← {t.summary.back}
				</Link>
				<Image
					src="/brand/av-logo.svg"
					alt={t.home.logoAlt}
					width={32}
					height={32}
					className="h-8 w-8"
				/>
			</header>

			<section className="shell grid flex-1 gap-12 py-(--space-block) lg:grid-cols-[1.3fr_1fr] lg:items-start lg:gap-16">
				<div className="@container">
					<SummaryPoster years={years} />
				</div>
				<div className="lg:border-l lg:border-brand-line lg:pl-10">
					<SummaryProofs claims={claims} lang={lang} />
					<SummaryContact />
				</div>
			</section>
		</main>
	);
}
