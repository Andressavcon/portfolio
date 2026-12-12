import Image from "next/image";
import { notFound } from "next/navigation";

import { ClaimCounter } from "@/components/ClaimCounter";
import { ClaimsReport } from "@/components/claims/ClaimsReport";
import { ContactSection } from "@/components/contact/ContactSection";
import { CounterHelp } from "@/components/experience/CounterHelp";
import { ProfileSwitcher } from "@/components/experience/ProfileSwitcher";
import { HeroActions } from "@/components/hero/HeroActions";
import { HeroTape } from "@/components/hero/HeroTape";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { StackCard } from "@/components/stack/StackCard";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getClaims } from "@/lib/claimsData";
import { ConstructionChip } from "@/components/ConstructionBadge";

export default async function Home({ params }: PageProps<"/[lang]">) {
	const { lang } = await params;
	if (!hasLocale(lang)) notFound();

	const t = await getDictionary(lang);
	const claims = await getClaims();

	return (
		<main className="stack flex min-h-screen flex-col overflow-x-clip bg-[#08080a]">
			<StackCard
				index={1}
				faceClassName="rounded-t-[10px] bg-brand-charcoal"
				contentClassName="flex min-h-svh flex-col"
			>
				<header className="shell flex items-center justify-between gap-4 pt-6">
					<div className="flex min-w-0 items-center gap-3">
						<Image
							src="/brand/av-logo.svg"
							alt={t.home.logoAlt}
							width={32}
							height={32}
							className="h-8 w-8"
							priority
						/>
						<ConstructionChip />
					</div>
					<div className="flex shrink-0 items-center gap-5 md:gap-8">
						<ProfileSwitcher
							languages={
								<LanguageSwitcher current={lang} label={t.languages.label} />
							}
						/>
						<div className="hidden sm:block">
							<LanguageSwitcher current={lang} label={t.languages.label} />
						</div>
					</div>
				</header>

				<section
					aria-labelledby="hero-title"
					className="shell @container flex flex-1 flex-col justify-center pt-6 pb-(--space-block)"
				>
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

					<div className="mt-6 md:mt-8">
						<HeroActions />
					</div>
				</section>

				<HeroTape total={claims.length} />
			</StackCard>

			<StackCard
				index={2}
				anchorId="ensaios"
				faceClassName="rounded-t-[18px] bg-[#131316]"
			>
				<ClaimsReport claims={claims} />
			</StackCard>

			<StackCard
				index={3}
				anchorId="contato"
				faceClassName="overflow-clip rounded-t-[18px] bg-brand-graphite"
				contentClassName="flex min-h-svh flex-col"
			>
				<ContactSection />
			</StackCard>
		</main>
	);
}
