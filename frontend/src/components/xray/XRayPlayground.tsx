"use client";

import {
	useEffect,
	useRef,
	useState,
	type CSSProperties,
	type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";

import { useExperience } from "@/components/experience/ExperienceProvider";
import {
	XRAY_COLORS,
	XRAY_SHAPES,
	XRAY_SIZES,
	DEFAULT_PADDING,
	XRAY_STEPS,
	XRAY_TEXT_MAX,
	buildSource,
	cleanText,
	cssLines,
	type XrayGroup,
	type XrayLine,
	type XrayState,
} from "@/lib/xray";

const CLAIM_SLUG = "front-end";
const HIGHLIGHT_MS = 1100;
const COPIED_MS = 2000;

type Highlight = XrayGroup | "text";

function initialState(text: string): XrayState {
	return { color: null, shape: null, size: null, text, depth: false };
}

function Choice({
	selected,
	onClick,
	children,
}: {
	selected: boolean;
	onClick: () => void;
	children: ReactNode;
}) {
	return (
		<button
			type="button"
			aria-pressed={selected}
			onClick={onClick}
			className={`flex items-center gap-2.5 rounded-xl border bg-brand-graphite px-4 py-2.5 font-mono text-[13px] transition hover:-translate-y-px hover:border-brand-mist/50 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-lime motion-reduce:transition-none ${
				selected
					? "border-brand-lime text-brand-lime shadow-[inset_0_0_0_1px_var(--color-brand-lime)]"
					: "border-brand-line text-brand-ivory"
			}`}
		>
			{children}
		</button>
	);
}

function CodeLine({
	number,
	fresh,
	children,
}: {
	number?: number;
	fresh: boolean;
	children: ReactNode;
}) {
	return (
		<div
			className={`flex border-l-2 px-3.5 transition-colors duration-[1400ms] motion-reduce:transition-none ${
				fresh ? "border-brand-lime bg-brand-lime/10" : "border-transparent"
			}`}
		>
			<span
				aria-hidden
				className="mr-3.5 w-5 shrink-0 select-none text-right text-brand-mist/40"
			>
				{number}
			</span>
			<span className="whitespace-pre">{children}</span>
		</div>
	);
}

const HEX = /#[0-9a-f]{6}\b/i;

function ColorValue({ value }: { value: string }) {
	const match = value.match(HEX);
	if (!match || match.index === undefined)
		return <span className="text-[#f5c76e]">{value}</span>;
	const hex = match[0];
	return (
		<span className="text-[#f5c76e]">
			{value.slice(0, match.index)}
			<span
				aria-hidden
				className="mr-1 inline-block h-2.5 w-2.5 rounded-[2px] align-middle ring-1 ring-white/25"
				style={{ background: hex }}
			/>
			<span
				className="underline decoration-2 underline-offset-4"
				style={{ textDecorationColor: hex }}
			>
				{hex}
			</span>
			{value.slice(match.index + hex.length)}
		</span>
	);
}

function Tag({
	children,
	className,
}: {
	children: ReactNode;
	className: string;
}) {
	return (
		<span
			aria-hidden
			className={`pointer-events-none absolute whitespace-nowrap rounded bg-brand-charcoal/90 px-1.5 py-0.5 font-mono text-[10px] leading-none text-brand-amber ring-1 ring-brand-amber/60 ${className}`}
		>
			{children}
		</span>
	);
}

function renderLine(line: XrayLine) {
	if (line.kind === "open")
		return (
			<>
				<span className="text-[#ff7ab6]">{line.selector}</span> {"{"}
			</>
		);
	if (line.kind === "decl")
		return (
			<>
				{"  "}
				<span className="text-[#8ab4ff]">{line.property}</span>:{" "}
				<ColorValue value={line.value} />;
			</>
		);
	return "}";
}

type Tab = "css" | "html";

export function XRayPlayground() {
	const { t } = useTranslation();
	const { markVerified } = useExperience();
	const [state, setState] = useState<XrayState>(() =>
		initialState(t("xray.defaultText")),
	);
	const [step, setStep] = useState(0);
	const [answered, setAnswered] = useState(false);
	const [finished, setFinished] = useState(false);
	const [draft, setDraft] = useState("");
	const [error, setError] = useState("");
	const [fresh, setFresh] = useState<Highlight[]>([]);
	const [copied, setCopied] = useState(false);
	const [tab, setTab] = useState<Tab>("css");
	const buttonRef = useRef<HTMLButtonElement>(null);
	const rootRef = useRef<HTMLDivElement>(null);

	function bringMissionIntoView() {
		if (!window.matchMedia("(max-width: 1023px)").matches) return;
		const reduce = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		rootRef.current?.scrollIntoView({
			behavior: reduce ? "auto" : "smooth",
			block: "start",
		});
	}

	const current = XRAY_STEPS[step];
	const lines = cssLines(state);
	const lineCount = lines.length + 1;
	const isLast = step === XRAY_STEPS.length - 1;
	const source = buildSource(state);

	useEffect(() => {
		if (fresh.length === 0) return;
		const timer = window.setTimeout(() => setFresh([]), HIGHLIGHT_MS);
		return () => window.clearTimeout(timer);
	}, [fresh]);

	useEffect(() => {
		if (!copied) return;
		const timer = window.setTimeout(() => setCopied(false), COPIED_MS);
		return () => window.clearTimeout(timer);
	}, [copied]);

	function apply(patch: Partial<XrayState>, highlight: Highlight) {
		setState((previous) => ({ ...previous, ...patch }));
		setFresh([highlight]);
		setAnswered(true);
	}

	function writeText() {
		const value = cleanText(draft);
		if (!value) {
			setError(t("xray.textError"));
			return;
		}
		apply({ text: value }, "text");
	}

	function next() {
		if (!answered) return;
		if (!isLast) {
			setStep((value) => value + 1);
			setAnswered(false);
			setError("");
			bringMissionIntoView();
			return;
		}
		bringMissionIntoView();
		setFinished(true);
		setTab("html");
		markVerified(CLAIM_SLUG);
	}

	function restart() {
		setState(initialState(t("xray.defaultText")));
		setStep(0);
		setAnswered(false);
		setFinished(false);
		setDraft("");
		setCopied(false);
		setTab("css");
	}

	async function copy() {
		try {
			await navigator.clipboard.writeText(source);
		} catch {
			const area = document.createElement("textarea");
			area.value = source;
			document.body.appendChild(area);
			area.select();
			document.execCommand("copy");
			area.remove();
		}
		setCopied(true);
	}

	const buttonStyle = {
		"--bg": state.color?.bg ?? "#3a3a42",
		"--fg": state.color?.fg ?? "#cfcfc8",
		"--edge": state.color?.edge ?? "#555555",
		"--r": state.shape?.radius ?? "6px",
		"--pad": state.size?.padding ?? DEFAULT_PADDING,
		"--lift": state.depth ? "-6px" : "0px",
		"--press": state.depth ? "-2px" : "0px",
		"--sh": state.depth ? "4px" : "0px",
		"--depth": state.depth ? "1" : "0",
		"--ring": `3px solid ${state.color?.bg ?? "#c6f432"}`,
	} as CSSProperties;

	const [padY, padX] = (state.size?.padding ?? DEFAULT_PADDING).split(" ");
	const showShape = !finished && current === "shape" && state.shape !== null;
	const showSize = !finished && current === "size" && state.size !== null;
	const showDepth = !finished && current === "depth" && state.depth;

	const hint = state.depth ? t("xray.hintPress") : t("xray.hintTap");

	const tabClass = (active: boolean) =>
		`rounded-md px-2.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-lime ${
			active
				? "bg-brand-graphite text-brand-ivory"
				: "text-brand-mist hover:text-brand-ivory"
		}`;

	return (
		<div
			ref={rootRef}
			className={`flex scroll-mt-4 flex-col overflow-clip rounded-2xl border border-brand-line bg-brand-charcoal lg:mb-0 lg:grid lg:h-full lg:max-h-[52rem] lg:min-h-[26rem] lg:grid-cols-[minmax(17rem,21rem)_minmax(0,1.15fr)_minmax(0,1fr)] ${finished ? "mb-6" : "mb-[4.75rem]"}`}
		>
			<div className="flex flex-col lg:min-h-0 lg:border-r lg:border-brand-line">
				<div className="flex items-center gap-4 border-b border-brand-line px-5 py-3.5">
					<span className="font-mono text-[11px] uppercase tracking-[0.25em] text-brand-amber">
						{t("xray.eyebrow")}
					</span>
					<ol
						aria-label={t("xray.missionOf", {
							current: step + 1,
							total: XRAY_STEPS.length,
						})}
						className="flex flex-1 gap-1.5"
					>
						{XRAY_STEPS.map((id, index) => (
							<li
								key={id}
								className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${
									finished || index < step
										? "bg-brand-lime"
										: index === step
											? "bg-brand-amber"
											: "bg-brand-line"
								}`}
							/>
						))}
					</ol>
				</div>

				<div className="flex flex-1 flex-col gap-5 px-5 py-5 lg:overflow-y-auto">
					<div className="grid grid-cols-[auto_1fr] items-start gap-4 lg:grid-cols-1 lg:gap-3">
						<span
							aria-hidden
							className="font-display text-6xl leading-[0.8] font-medium tracking-tighter text-transparent [-webkit-text-stroke:1.5px_var(--color-brand-lime)]"
						>
							{finished ? "✓" : String(step + 1).padStart(2, "0")}
						</span>
						<div aria-live="polite">
							<p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand-mist">
								{finished
									? t("xray.doneEyebrow")
									: t("xray.missionOf", {
											current: step + 1,
											total: XRAY_STEPS.length,
										})}
							</p>
							<h2 className="mt-1 font-display text-xl font-medium uppercase leading-tight tracking-tight">
								{finished
									? t("xray.doneTitle")
									: t(`xray.missions.${current}.title`)}
							</h2>
							<p className="mt-1.5 text-sm leading-relaxed text-brand-mist">
								{finished
									? t("xray.doneText")
									: t(`xray.missions.${current}.description`)}
							</p>
						</div>
					</div>

					{!finished && (
						<div className="flex flex-wrap items-center gap-2">
							{current === "color" &&
								XRAY_COLORS.map((color) => (
									<Choice
										key={color.id}
										selected={state.color?.id === color.id}
										onClick={() => apply({ color }, "color")}
									>
										<span
											aria-hidden
											className="h-[18px] w-[18px] rounded-[5px] shadow-[inset_0_-3px_0_rgba(0,0,0,0.25)]"
											style={{ background: color.bg }}
										/>
										{t(`xray.colors.${color.id}`)}
									</Choice>
								))}
							{current === "shape" &&
								XRAY_SHAPES.map((shape) => (
									<Choice
										key={shape.id}
										selected={state.shape?.id === shape.id}
										onClick={() => apply({ shape }, "shape")}
									>
										<span
											aria-hidden
											className="h-3.5 w-6 border-2 border-current"
											style={{
												borderRadius:
													shape.id === "pill"
														? "99px"
														: shape.id === "rounded"
															? "6px"
															: "1px",
											}}
										/>
										{t(`xray.shapes.${shape.id}`)}
									</Choice>
								))}
							{current === "text" && (
								<>
									<label className="sr-only" htmlFor="xray-text">
										{t("xray.textLabel")}
									</label>
									<input
										id="xray-text"
										value={draft}
										maxLength={XRAY_TEXT_MAX}
										placeholder={t("xray.textPlaceholder")}
										aria-invalid={error ? true : undefined}
										aria-describedby={error ? "xray-text-error" : undefined}
										onChange={(event) => {
											setDraft(event.target.value);
											setError("");
										}}
										onKeyDown={(event) => {
											if (event.key === "Enter") writeText();
										}}
										className="w-44 rounded-xl border border-brand-line bg-brand-graphite px-4 py-2.5 font-mono text-sm text-brand-ivory placeholder:text-brand-mist/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-lime"
									/>
									<Choice selected={answered} onClick={writeText}>
										{t("xray.write")}
									</Choice>
									{error && (
										<p
											id="xray-text-error"
											role="alert"
											className="basis-full text-xs text-brand-alert"
										>
											{error}
										</p>
									)}
								</>
							)}
							{current === "depth" && (
								<Choice
									selected={state.depth}
									onClick={() => apply({ depth: true }, "depth")}
								>
									<span aria-hidden>⤓</span>
									{t("xray.depthOn")}
								</Choice>
							)}
							{current === "size" &&
								XRAY_SIZES.map((size, index) => (
									<Choice
										key={size.id}
										selected={state.size?.id === size.id}
										onClick={() => apply({ size }, "size")}
									>
										<span
											aria-hidden
											className="rounded-[3px] border-2 border-current"
											style={{ width: 14 + index * 6, height: 8 + index * 3 }}
										/>
										{t(`xray.sizes.${size.id}`)}
									</Choice>
								))}
						</div>
					)}

					{finished && (
						<div className="flex flex-col gap-3">
							<p className="text-sm text-brand-ivory/85">{t("xray.outText")}</p>
							<div className="flex flex-nowrap gap-2">
								<button
									type="button"
									onClick={copy}
									className={`whitespace-nowrap rounded-full px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em] transition focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-lime ${
										copied
											? "border border-brand-lime bg-transparent text-brand-lime"
											: "bg-brand-lime text-brand-charcoal hover:opacity-90"
									}`}
								>
									{copied ? `✓ ${t("xray.copied")}` : t("xray.copy")}
								</button>
								<button
									type="button"
									onClick={restart}
									className="whitespace-nowrap rounded-full border border-brand-line px-4 py-2.5 font-mono text-xs uppercase tracking-[0.1em] text-brand-ivory transition hover:border-brand-lime focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-lime"
								>
									{t("xray.restart")}
								</button>
							</div>
							<span role="status" className="sr-only">
								{copied ? t("xray.copiedNotice") : ""}
							</span>
						</div>
					)}
				</div>

				<div className="hidden items-center justify-between gap-3 border-t border-brand-line px-5 py-3 lg:flex">
					<p className="font-mono text-[11px] leading-snug text-brand-mist">
						<span className="text-brand-lime">
							{t("xray.lines", { count: lineCount })}
						</span>
						<br />
						{t("xray.typed")}
					</p>
					{!finished && (
						<button
							type="button"
							onClick={next}
							disabled={!answered}
							className="shrink-0 rounded-full bg-brand-lime px-5 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-brand-charcoal transition hover:translate-x-0.5 disabled:cursor-default disabled:opacity-25 disabled:hover:translate-x-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-lime"
						>
							{isLast ? t("xray.stampAction") : t("xray.next")}
						</button>
					)}
				</div>
			</div>

			<div className="order-3 flex min-h-0 flex-col border-t border-brand-line bg-[#0b0b0d] lg:order-none lg:border-t-0 lg:border-r">
				<div className="flex items-center gap-1.5 border-b border-brand-line px-3 py-2.5 font-mono text-[11px]">
					<span aria-hidden className="h-2 w-2 rounded-full bg-brand-line" />
					<span aria-hidden className="h-2 w-2 rounded-full bg-brand-line" />
					<span
						aria-hidden
						className="mr-1.5 h-2 w-2 rounded-full bg-brand-line"
					/>
					<button
						type="button"
						onClick={() => setTab("css")}
						aria-pressed={tab === "css"}
						className={tabClass(tab === "css")}
					>
						{t("xray.file")}
					</button>
					{finished && (
						<button
							type="button"
							onClick={() => setTab("html")}
							aria-pressed={tab === "html"}
							className={tabClass(tab === "html")}
						>
							{t("xray.fileFull")}
						</button>
					)}
				</div>
				<div className="flex-1 overflow-auto py-3 font-mono text-[12.5px] leading-[1.8]">
					{tab === "html" && finished ? (
						<pre className="px-4 text-brand-ivory/90">{source}</pre>
					) : (
						<>
							{lines.map((line, index) => (
								<CodeLine
									key={`${index}-${line.kind}`}
									number={index + 1}
									fresh={line.group !== undefined && fresh.includes(line.group)}
								>
									{renderLine(line)}
								</CodeLine>
							))}
							<CodeLine fresh={fresh.includes("text")}>
								<span className="text-brand-mist/50">
									{'<button class="botao">'}
								</span>
								<span className="text-[#b5e46a]">{state.text}</span>
								<span className="text-brand-mist/50">{"</button>"}</span>
							</CodeLine>
						</>
					)}
				</div>
			</div>

			<div className="relative order-2 flex min-h-44 items-center justify-center overflow-hidden border-t border-brand-line bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,#24242b_0%,var(--color-brand-charcoal)_75%)] lg:order-none lg:min-h-0 lg:border-t-0">
				<div
					aria-hidden
					className="absolute inset-0 bg-[radial-gradient(#2a2a32_1px,transparent_1px)] bg-size-[18px_18px] mask-[radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]"
				/>
				<span className="absolute top-3 left-3.5 font-mono text-[10px] uppercase tracking-[0.25em] text-brand-mist/60">
					{t("xray.result")}
				</span>
				<button
					ref={buttonRef}
					type="button"
					style={buttonStyle}
					className="group relative cursor-pointer rounded-(--r) border-0 bg-transparent p-0 outline-offset-[6px] transition-[filter] hover:brightness-110 focus:outline-none focus-visible:[outline:var(--ring)]"
				>
					<span
						aria-hidden
						className="absolute inset-0 translate-y-(--sh) rounded-(--r) bg-black/45 opacity-(--depth) blur-[5px] transition-transform duration-600 ease-[cubic-bezier(0.3,0.7,0.4,1)] group-hover:translate-y-[calc(var(--sh)*1.5)] group-hover:duration-250 group-active:translate-y-px group-active:duration-[34ms] motion-reduce:transition-none"
					/>
					<span
						aria-hidden
						className="absolute inset-0 rounded-(--r) bg-[linear-gradient(to_left,color-mix(in_srgb,var(--edge)_60%,black)_0%,var(--edge)_8%,var(--edge)_92%,color-mix(in_srgb,var(--edge)_60%,black)_100%)] opacity-(--depth)"
					/>
					<span
						className={`relative block overflow-hidden translate-y-(--lift) rounded-(--r) bg-(--bg) [padding:var(--pad)] font-display text-lg font-medium text-(--fg) transition-[translate,background-color,border-radius] duration-600 ease-[cubic-bezier(0.3,0.7,0.4,1)] group-hover:translate-y-[calc(var(--lift)*1.4)] group-hover:duration-250 group-active:translate-y-(--press) group-active:duration-[34ms] motion-reduce:transition-none`}
					>
						{state.text}
						{showSize && (
							<span
								aria-hidden
								className="pointer-events-none absolute inset-0"
							>
								<span
									className="absolute inset-x-0 top-0 border-b border-dashed border-black/40 bg-[repeating-linear-gradient(45deg,rgba(14,14,16,0.32)_0_3px,transparent_3px_7px)]"
									style={{ height: padY }}
								/>
								<span
									className="absolute inset-x-0 bottom-0 border-t border-dashed border-black/40 bg-[repeating-linear-gradient(45deg,rgba(14,14,16,0.32)_0_3px,transparent_3px_7px)]"
									style={{ height: padY }}
								/>
								<span
									className="absolute left-0 border-r border-dashed border-black/40 bg-[repeating-linear-gradient(-45deg,rgba(14,14,16,0.32)_0_3px,transparent_3px_7px)]"
									style={{ top: padY, bottom: padY, width: padX }}
								/>
								<span
									className="absolute right-0 border-l border-dashed border-black/40 bg-[repeating-linear-gradient(-45deg,rgba(14,14,16,0.32)_0_3px,transparent_3px_7px)]"
									style={{ top: padY, bottom: padY, width: padX }}
								/>
							</span>
						)}
					</span>
					{showShape && (
						<>
							<span
								aria-hidden
								className="pointer-events-none absolute inset-0 -m-1.5 rounded-[calc(var(--r)+6px)] border border-dashed border-brand-amber"
							/>
							<Tag className="-top-8 -left-3">
								↘ border-radius: {state.shape?.radius}
							</Tag>
						</>
					)}
					{showSize && (
						<>
							<Tag className="-top-8 left-1/2 -translate-x-1/2">↕ {padY}</Tag>
							<Tag className="top-1/2 -left-14 -translate-y-1/2">↔ {padX}</Tag>
						</>
					)}
					{showDepth && (
						<>
							<span
								aria-hidden
								className="pointer-events-none absolute -right-3 bottom-0 h-1.5 w-2 border-y border-r border-brand-amber"
							/>
							<Tag className="-right-[4.75rem] -bottom-1">
								{t("xray.edgeTag")}
							</Tag>
						</>
					)}
				</button>
				<span className="absolute inset-x-0 bottom-3.5 text-center font-mono text-[11px] text-brand-mist/70">
					{hint}
				</span>
				{finished && (
					<span className="absolute top-4 right-4 rotate-[-9deg] border-2 border-brand-lime px-2.5 py-1 font-mono text-xs uppercase tracking-[0.2em] text-brand-lime outline outline-offset-[3px] outline-brand-lime transition duration-400 ease-[cubic-bezier(0.5,1.8,0.6,1)] starting:scale-[2.4] starting:opacity-0 motion-reduce:transition-none">
						✓ {t("xray.verified")}
					</span>
				)}
			</div>

			<div
				className={`order-4 flex items-center justify-between gap-3 border-t border-brand-line px-5 py-3 lg:hidden ${
					finished
						? ""
						: "fixed inset-x-0 bottom-0 z-30 bg-brand-charcoal/95 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm"
				}`}
			>
				<p className="font-mono text-[11px] leading-snug text-brand-mist">
					{!finished && (
						<span className="block uppercase tracking-[0.15em] text-brand-amber">
							{t("xray.missionOf", {
								current: step + 1,
								total: XRAY_STEPS.length,
							})}
						</span>
					)}
					<span className="text-brand-lime">
						{t("xray.lines", { count: lineCount })}
					</span>
					{" · "}
					{t("xray.typed")}
				</p>
				{!finished && (
					<button
						type="button"
						onClick={next}
						disabled={!answered}
						className="shrink-0 rounded-full bg-brand-lime px-5 py-3 font-mono text-xs uppercase tracking-[0.12em] text-brand-charcoal transition disabled:cursor-default disabled:opacity-25 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-lime"
					>
						{isLast ? t("xray.stampAction") : t("xray.next")}
					</button>
				)}
			</div>
		</div>
	);
}
