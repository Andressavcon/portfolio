import Image from "next/image";
import { notFound } from "next/navigation";

import { AboutSection } from "@/components/about/AboutSection";
import { ClaimCounter } from "@/components/ClaimCounter";
import { ClaimsReport } from "@/components/claims/ClaimsReport";
import { ContactSection } from "@/components/contact/ContactSection";
import { CounterHelp } from "@/components/experience/CounterHelp";
import {
	ProfileMenu,
	ProfileTrigger,
} from "@/components/experience/ProfileSwitcher";
import { HeroActions } from "@/components/hero/HeroActions";
import { HeroStatus } from "@/components/hero/HeroStatus";
import { HeroTape } from "@/components/hero/HeroTape";
import { HeroViewing } from "@/components/hero/HeroViewing";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { StackCard } from "@/components/stack/StackCard";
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
		<main className="stack relative flex min-h-screen flex-col overflow-x-clip bg-[#08080a]">
			<TopPill
				languages={languages}
				sheetLanguages={
					<LanguageSwitcher current={lang} label={t.languages.label} replace />
				}
			/>
			<ProfileMenu languages={languages} />

			<StackCard
				index={1}
				faceClassName="rounded-t-[10px] bg-brand-charcoal"
				contentClassName="flex min-h-svh flex-col"
			>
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
					<HeroViewing />
					<div className="flex items-center gap-2">
						<p className="font-mono text-[11px] tracking-[0.2em] text-brand-mist uppercase md:text-xs">
							{t.home.counter} <ClaimCounter total={claims.length} />
						</p>
						<CounterHelp />
					</div>

					<h1
						id="hero-title"
						className="mt-4 font-display text-display-xl font-medium tracking-tight text-balance uppercase md:mt-6"
					>
						{t.home.titleLine1}
						<br />
						<span className="text-brand-amber">{t.home.titleLine2}</span>
					</h1>

					<p className="mt-6 max-w-[34ch] font-serif text-lede text-brand-mist italic md:mt-10">
						{t.home.subtitle}
					</p>
					<HeroStatus />

					<div className="mt-6 md:mt-8">
						<HeroActions />
					</div>
				</section>

				<HeroTape total={claims.length} />
			</StackCard>

			<StackCard
				index={2}
				anchorId="quem-sou"
				faceClassName="rounded-t-[18px] bg-[#111113]"
				contentClassName="lg:flex lg:min-h-svh lg:flex-col lg:justify-center"
			>
				<AboutSection years={years} />
			</StackCard>

			<StackCard
				index={3}
				anchorId="ensaios"
				faceClassName="rounded-t-[18px] bg-[#141417]"
			>
				<ClaimsReport claims={claims} />
			</StackCard>

			<StackCard
				index={4}
				anchorId="contato"
				faceClassName="overflow-clip rounded-t-[18px] bg-brand-graphite"
				contentClassName="flex min-h-svh flex-col"
			>
				<ContactSection />
			</StackCard>
		</main>
	);
}
