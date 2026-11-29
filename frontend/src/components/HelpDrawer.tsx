"use client";

import { useId, useRef, type ReactNode } from "react";

type HelpDrawerProps = {
	titulo: string;
	children: ReactNode;
	obra?: ReactNode;
	documentacaoHref?: string;
	rotulos?: RotulosAjuda;
};

type RotulosAjuda = {
	obra: string;
	rotulo: string;
	abrir: string;
	fechar: string;
	documentacao: string;
	emBreve: string;
};

const ROTULOS_PADRAO: RotulosAjuda = {
	obra: "NA OBRA",
	rotulo: "AJUDA",
	abrir: "Ajuda",
	fechar: "Fechar ajuda",
	documentacao: "VER DOCUMENTAÇÃO COMPLETA →",
	emBreve: "DOCUMENTAÇÃO COMPLETA EM BREVE",
};

export function HelpDrawer({
	titulo,
	children,
	obra,
	documentacaoHref,
	rotulos = ROTULOS_PADRAO,
}: HelpDrawerProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const tituloRef = useRef<HTMLHeadingElement>(null);
	const tituloId = useId();

	const abrir = () => {
		dialogRef.current?.showModal();
		tituloRef.current?.focus();
	};

	const fechar = () => dialogRef.current?.close();

	return (
		<>
			<button
				type="button"
				onClick={abrir}
				aria-label={`${rotulos.abrir}: ${titulo}`}
				aria-haspopup="dialog"
				className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-linha font-mono text-[10px] text-nevoa opacity-50 transition duration-200 hover:border-ambar hover:text-ambar hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ambar"
			>
				?
			</button>

			<dialog
				ref={dialogRef}
				aria-labelledby={tituloId}
				onClick={(evento) => {
					if (evento.target === dialogRef.current) fechar();
				}}
				className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-transparent p-0 text-inherit translate-x-full opacity-0 transition-[translate,opacity,display,overlay] duration-300 ease-out transition-discrete open:translate-x-0 open:opacity-100 starting:open:translate-x-full starting:open:opacity-0 backdrop:bg-black/0 backdrop:transition-[background-color,backdrop-filter,display,overlay] backdrop:duration-300 backdrop:transition-discrete open:backdrop:bg-black/60 open:backdrop:backdrop-blur-sm starting:open:backdrop:bg-black/0 motion-reduce:transition-none motion-reduce:backdrop:transition-none"
			>
				<div className="flex h-full flex-col border-l border-linha bg-carvao">
					<div
						aria-hidden
						className="h-px w-full bg-linear-to-r from-ambar via-ambar/40 to-ciano"
					/>

					<header className="flex items-start justify-between gap-4 px-7 pt-7 pb-5">
						<div className="space-y-2">
							<p className="font-mono text-[11px] tracking-[0.2em] text-ciano">
								{rotulos.rotulo}
							</p>
							<h2
								id={tituloId}
								ref={tituloRef}
								tabIndex={-1}
								className="font-display text-2xl leading-tight font-medium outline-none"
							>
								{titulo}
							</h2>
						</div>
						<button
							type="button"
							onClick={fechar}
							aria-label={rotulos.fechar}
							className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-linha text-nevoa transition-colors hover:border-nevoa hover:text-inherit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ambar"
						>
							<svg
								aria-hidden
								viewBox="0 0 24 24"
								className="h-4 w-4"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
							>
								<path d="M6 6l12 12M18 6L6 18" />
							</svg>
						</button>
					</header>

					<div className="flex-1 space-y-6 overflow-y-auto px-7 pb-7">
						<section className="space-y-3 text-[15px] leading-relaxed text-nevoa">
							{children}
						</section>

						{obra && (
							<section className="rounded-xl border border-linha bg-white/2 p-5">
								<p className="mb-2 font-mono text-[11px] tracking-[0.2em] text-ambar">
									{rotulos.obra}
								</p>
								<div className="text-[15px] leading-relaxed text-nevoa">
									{obra}
								</div>
							</section>
						)}
					</div>

					<footer className="border-t border-linha px-7 py-4">
						{documentacaoHref ? (
							<a
								href={documentacaoHref}
								className="font-mono text-xs tracking-widest text-nevoa transition-colors hover:text-ambar"
							>
								{rotulos.documentacao}
							</a>
						) : (
							<p className="font-mono text-xs tracking-widest text-nevoa/60">
								{rotulos.emBreve}
							</p>
						)}
					</footer>
				</div>
			</dialog>
		</>
	);
}
