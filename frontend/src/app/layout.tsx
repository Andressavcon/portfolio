import type { Metadata } from "next";
import {
	Unbounded,
	Instrument_Serif,
	Geist,
	Geist_Mono,
} from "next/font/google";
import "./globals.css";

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

export const metadata: Metadata = {
	title: "Andressa Vargas Conrado — PROVA.",
	description: "Não acredite no meu currículo. Teste.",
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html
			lang="pt-BR"
			className={`${unbounded.variable} ${instrumentSerif.variable} ${geist.variable} ${geistMono.variable}`}
		>
			<body suppressHydrationWarning>{children}</body>
		</html>
	);
}
