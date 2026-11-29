import type { Metadata } from "next";
import {
	Unbounded,
	Instrument_Serif,
	Geist,
	Geist_Mono,
} from "next/font/google";
import "../globals.css";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

const unbounded = Unbounded({
	subsets: ["latin"],
	weight: ["400", "500"],
	variable: "--font-unbounded",
});
const instrumentSerif = Instrument_Serif({
	subsets: ["latin"],
	weight: "400",
	style: ["normal", "italic"],
	variable: "--font-instrument-serif",
});
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({
	subsets: ["latin"],
	variable: "--font-geist-mono",
});

export async function generateMetadata({
	params,
}: {
	params: Promise<{ lang: string }>;
}): Promise<Metadata> {
	const { lang } = await params;
	if (!hasLocale(lang)) return {};

	const t = await getDictionary(lang);
	return { title: t.meta.title, description: t.meta.description };
}

export function generateStaticParams() {
	return locales.map((lang) => ({ lang }));
}

export default async function RootLayout({
	children,
	params,
}: LayoutProps<"/[lang]">) {
	const { lang } = await params;

	return (
		<html
			lang={lang === "pt" ? "pt-BR" : lang}
			className={`${unbounded.variable} ${instrumentSerif.variable} ${geist.variable} ${geistMono.variable}`}
		>
			<body suppressHydrationWarning>{children}</body>
		</html>
	);
}
