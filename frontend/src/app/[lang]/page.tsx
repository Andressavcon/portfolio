import Image from "next/image";
import { notFound } from "next/navigation";

import { ContadorAfirmacoes } from "@/components/ContadorAfirmacoes";
import { HelpDrawer } from "@/components/HelpDrawer";
import { SeletorIdioma } from "@/components/SeletorIdioma";
import { hasLocale } from "@/i18n/config";
import { obterDicionario } from "@/i18n/dicionarios";

export default async function Home({ params }: PageProps<"/[lang]">) {
	const { lang } = await params;
	if (!hasLocale(lang)) notFound();

	const t = await obterDicionario(lang);

	return (
		<main className="flex min-h-screen flex-col">
			<header className="flex justify-end px-6 pt-6 md:px-14">
				<SeletorIdioma atual={lang} rotulo={t.idiomas.rotulo} />
			</header>

			<section className="flex max-w-6xl flex-1 flex-col justify-center gap-6 px-6 md:px-14">
				<Image
					src="/brand/av-logo.svg"
					alt="Monograma AV"
					width={56}
					height={56}
					className="h-14 w-14"
					priority
				/>

				<div className="flex items-center gap-2">
					<p className="font-mono text-xs tracking-widest text-nevoa">
						{t.home.contador} <ContadorAfirmacoes />
					</p>
					<HelpDrawer
						titulo={t.ajudaContador.titulo}
						obra={t.ajudaContador.obra}
						rotulos={t.ajuda}
					>
						<p>{t.ajudaContador.texto1}</p>
						<p>{t.ajudaContador.texto2}</p>
					</HelpDrawer>
				</div>

				<h1 className="font-display text-4xl leading-[1.05] font-medium tracking-tight md:text-6xl">
					{t.home.tituloLinha1}
					<br />
					<span className="text-ambar">{t.home.tituloLinha2}</span>
				</h1>

				<p className="font-serif text-xl text-nevoa italic md:text-2xl">
					{t.home.subtitulo}
				</p>

				<div className="flex flex-wrap gap-3">
					<a
						href="#"
						className="rounded-[10px] bg-ambar px-5 py-3.5 font-medium text-carvao transition-colors hover:bg-ambar-claro"
					>
						{t.home.comecar}
					</a>
					<a
						href="#"
						className="rounded-[10px] border border-linha px-5 py-3.5 transition-colors hover:border-nevoa"
					>
						{t.home.resumo}
					</a>
				</div>
			</section>

			<footer className="overflow-hidden border-t border-linha px-6 py-3 font-mono text-xs whitespace-nowrap text-ciano md:px-14">
				{t.home.rodape}
			</footer>
		</main>
	);
}
