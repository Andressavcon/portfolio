import Image from "next/image";

import { ContadorAfirmacoes } from "@/components/ContadorAfirmacoes";

export default function Home() {
	return (
		<main className="flex min-h-screen flex-col">
			<section className="flex max-w-6xl flex-1 flex-col justify-center gap-6 px-6 md:px-14">
				<Image
					src="/brand/av-logo.svg"
					alt="Monograma AV"
					width={56}
					height={56}
					className="h-14 w-14"
					priority
				/>

				<p className="font-mono text-xs tracking-widest text-nevoa">
					AFIRMAÇÕES VERIFICADAS <ContadorAfirmacoes />
				</p>

				<h1 className="font-display text-4xl leading-[1.05] font-medium tracking-tight md:text-6xl">
					NÃO ACREDITE NO MEU CURRÍCULO.
					<br />
					<span className="text-ambar">TESTE.</span>
				</h1>

				<p className="font-serif text-xl text-nevoa italic md:text-2xl">
					Andressa Vargas Conrado — desenvolvedora full stack Java + React.
				</p>

				<div className="flex flex-wrap gap-3">
					<a
						href="#"
						className="rounded-[10px] bg-ambar px-5 py-3.5 font-medium text-carvao transition-colors hover:bg-ambar-claro"
					>
						Começar a verificar →
					</a>
					<a
						href="#"
						className="rounded-[10px] border border-linha px-5 py-3.5 transition-colors hover:border-nevoa"
					>
						Resumo em 30s
					</a>
				</div>
			</section>

			<footer className="overflow-hidden border-t border-linha px-6 py-3 font-mono text-xs whitespace-nowrap text-ciano md:px-14">
				● EM CONSTRUÇÃO · CONSTRUINDO EM PÚBLICO
			</footer>
		</main>
	);
}
