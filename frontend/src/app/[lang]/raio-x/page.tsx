import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { XRayPlayground } from "@/components/xray/XRayPlayground";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export async function generateMetadata({
	params,
}: PageProps<"/[lang]/raio-x">): Promise<Metadata> {
	const { lang } = await params;
	if (!hasLocale(lang)) return {};

	const t = await getDictionary(lang);
	return { title: t.xray.metaTitle, description: t.xray.metaDescription };
}

export default async function XRayPage({
	params,
}: PageProps<"/[lang]/raio-x">) {
	const { lang } = await params;
	if (!hasLocale(lang)) notFound();

	const t = await getDictionary(lang);

	return (
		<main className="flex min-h-svh flex-col overflow-x-clip lg:h-svh">
			<header className="shell flex items-center justify-between gap-4 pt-6">
				<Link
					href={`/${lang}#ensaios`}
					className="font-mono text-xs tracking-[0.2em] text-brand-mist uppercase transition hover:text-brand-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
				>
					← {t.xray.back}
				</Link>
				<Image
					src="/brand/av-logo.svg"
					alt={t.home.logoAlt}
					width={32}
					height={32}
					className="h-8 w-8"
				/>
			</header>

			<section className="shell flex flex-1 flex-col justify-center pt-8 pb-16 lg:min-h-0 lg:justify-start lg:pt-5 lg:pb-6">
				<div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
					<div>
						<p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-amber">
							{t.xray.pageEyebrow}
						</p>
						<h1 className="mt-3 font-display text-[2.6rem] md:text-6xl lg:text-[clamp(1.75rem,4vw,3rem)] leading-[0.95] font-medium uppercase tracking-tight">
							{t.xray.title}
							<span className="block text-brand-mist">
								{t.xray.titleAccent}
							</span>
						</h1>
					</div>
					<p className="max-w-sm text-sm leading-relaxed text-brand-mist lg:pb-1 lg:text-right">
						{t.xray.intro}
					</p>
				</div>
				<div className="mt-10 lg:mt-6 lg:min-h-0 lg:flex-1">
					<XRayPlayground />
				</div>
			</section>
		</main>
	);
}
