import type { CSSProperties } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";

import { AboutSection } from "@/components/about/AboutSection";
import { InkReveal } from "@/components/about/InkReveal";
import { ClaimsIntro } from "@/components/claims/ClaimsIntro";
import { ClaimsReport } from "@/components/claims/ClaimsReport";
import { ContactSection } from "@/components/contact/ContactSection";
import {
	ProfileMenu,
	ProfileTrigger,
} from "@/components/experience/ProfileSwitcher";
import { FaqSection } from "@/components/faq/FaqSection";
import { CodeWord } from "@/components/hero/CodeWord";
import { HeroActions } from "@/components/hero/HeroActions";
import { HeroStatus } from "@/components/hero/HeroStatus";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { TopPill } from "@/components/topbar/TopPill";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getYearsOfExperience } from "@/lib/careerData";
import { getClaims } from "@/lib/claimsData";

export default async function Home({ params }: PageProps<"/[lang]">) {
	const { lang } = await params;
	if (!hasLocale(lang)) notFound();

	const t = await getDictionary(lang);
	const [claims, years] = await Promise.all([
		getClaims(),
		getYearsOfExperience(),
	]);
	const languages = (
		<LanguageSwitcher current={lang} label={t.languages.label} />
	);

	return (
		<main className="relative flex min-h-screen flex-col overflow-x-clip bg-brand-charcoal">
			<TopPill
				languages={languages}
				sheetLanguages={
					<LanguageSwitcher current={lang} label={t.languages.label} replace />
				}
			/>
			<ProfileMenu languages={languages} />

			<div className="flex min-h-svh flex-col">
				<header className="shell flex items-center justify-between gap-4 pt-6">
					<Image
						src="/brand/av-logo.svg"
						alt={t.home.logoAlt}
						width={32}
						height={32}
						className="h-8 w-8 shrink-0"
						priority
					/>
					<div className="flex shrink-0 items-center gap-5 md:gap-8">
						<ProfileTrigger />
						<div className="hidden sm:block">{languages}</div>
					</div>
				</header>

				<section
					aria-labelledby="hero-title"
					className="shell @container flex flex-1 flex-col justify-center pt-6 pb-(--space-block)"
				>
					<h1 id="hero-title" className="font-display font-medium uppercase">
						<span
							className="hero-line block leading-[0.95] tracking-tight text-balance"
							style={{ "--chars": t.home.titleLine1.length } as CSSProperties}
						>
							{t.home.titleLine1}
						</span>
						<CodeWord text={t.home.titleLine2} />
					</h1>

					<p className="mt-6 font-serif text-lede text-brand-mist italic md:mt-10">
						<span className="block">Andressa Vargas Conrado</span>
						<span className="block">{t.home.subtitle}</span>
					</p>
					<HeroStatus />

					<div className="mt-6 md:mt-8">
						<HeroActions />
					</div>
				</section>
			</div>

			<InkReveal id="quem-sou">
				<AboutSection years={years} />
			</InkReveal>

			<InkReveal tone="dark">
				<ClaimsIntro />
			</InkReveal>

			<div id="ensaios" className="relative z-1 bg-brand-charcoal">
				<ClaimsReport claims={claims} />
			</div>

			<div className="bg-brand-charcoal">
				<FaqSection />
			</div>

			<div
				id="contato"
				className="flex min-h-svh flex-col overflow-clip bg-brand-charcoal"
			>
				<ContactSection />
			</div>
		</main>
	);
}
