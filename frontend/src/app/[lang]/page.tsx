import Image from "next/image";
import { notFound } from "next/navigation";

import { ClaimCounter } from "@/components/ClaimCounter";
import { ClaimsReport } from "@/components/claims/ClaimsReport";
import { ConstructionToggle } from "@/components/experience/ConstructionToggle";
import { CounterHelp } from "@/components/experience/CounterHelp";
import { ProfileGreeting } from "@/components/experience/ProfileGreeting";
import { ProfileSwitcher } from "@/components/experience/ProfileSwitcher";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { fetchClaims } from "@/lib/api";
import { FALLBACK_CLAIMS } from "@/lib/claims";

export default async function Home({ params }: PageProps<"/[lang]">) {
	const { lang } = await params;
	if (!hasLocale(lang)) notFound();

	const t = await getDictionary(lang);
	const claims = await fetchClaims({ next: { revalidate: 3600 } }).catch(
		() => FALLBACK_CLAIMS,
	);

	return (
		<main className="flex min-h-screen flex-col">
			<header className="flex justify-end px-6 pt-6 md:px-14">
				<div className="flex items-center gap-5 md:gap-8">
					<ProfileSwitcher
						languages={
							<LanguageSwitcher current={lang} label={t.languages.label} />
						}
					/>
					<ConstructionToggle />
					<div className="hidden sm:block">
						<LanguageSwitcher current={lang} label={t.languages.label} />
					</div>
				</div>
			</header>

			<section className="relative flex min-h-[85dvh] max-w-6xl flex-col justify-center gap-6 px-6 pb-24 md:px-14">
				<Image
					src="/brand/av-logo.svg"
					alt={t.home.logoAlt}
					width={56}
					height={56}
					className="h-14 w-14"
					priority
				/>

				<div className="flex items-center gap-2">
					<p className="font-mono text-xs tracking-widest text-brand-mist">
						{t.home.counter} <ClaimCounter total={claims.length} />
					</p>
					<CounterHelp />
				</div>

				<h1 className="font-display text-4xl leading-[1.05] font-medium tracking-tight md:text-6xl">
					{t.home.titleLine1}
					<br />
					<span className="text-brand-amber">{t.home.titleLine2}</span>
				</h1>

				<p className="font-serif text-xl text-brand-mist italic md:text-2xl">
					{t.home.subtitle}
				</p>
				<ProfileGreeting />

				<div className="flex flex-wrap gap-3">
					<a
						href="#ensaios"
						className="rounded-[10px] bg-brand-amber px-5 py-3.5 font-medium text-brand-charcoal transition-colors hover:bg-brand-amber-light"
					>
						{t.home.start}
					</a>
					<a
						href="#"
						className="rounded-[10px] border border-brand-line px-5 py-3.5 transition-colors hover:border-brand-mist"
					>
						{t.home.summary}
					</a>
				</div>

				<a
					href="#ensaios"
					className="group absolute bottom-6 left-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em] text-brand-mist transition-colors hover:text-brand-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber md:left-14"
				>
					<span
						aria-hidden
						className="flex h-10 w-6 justify-center rounded-full border border-brand-line pt-2 transition-colors group-hover:border-brand-amber"
					>
						<span className="h-2 w-0.5 rounded-full bg-brand-amber motion-safe:animate-bounce" />
					</span>
					{t.home.scroll}
				</a>
			</section>

			<ClaimsReport claims={claims} />

			<footer className="overflow-hidden border-t border-brand-line px-6 py-3 font-mono text-xs whitespace-nowrap text-brand-cyan md:px-14">
				{t.home.footer}
			</footer>
		</main>
	);
}
