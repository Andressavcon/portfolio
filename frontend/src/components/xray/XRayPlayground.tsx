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
	countTweaks,
	cssLines,
	firstHex,
	isHex,
	nudgePx,
	pxNumbers,
	replaceHex,
	tweakKey,
	type XrayLine,
	type XrayState,
} from "@/lib/xray";

const CLAIM_SLUG = "front-end";
const HAND_KEY = "prova.freeModeHintSeen";
const HIGHLIGHT_MS = 1100;
const COPIED_MS = 2000;
const MOBILE = "(max-width: 1023px)";
const DRAG_PX = 3;
const LIMITS: Record<string, [number, number]> = {
	padding: [0, 120],
	"box-shadow": [0, 40],
	transform: [-40, 40],
};
const TOKEN = /(-?\d+px|#[0-9a-f]{6})/i;

function initialState(text: string): XrayState {
	return {
		color: null,
		shape: null,
		size: null,
		text,
		depth: false,
		tweaks: {},
	};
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
			className={`flex min-w-0 items-center justify-center gap-2 rounded-xl border bg-brand-graphite px-2.5 py-2 font-mono text-xs whitespace-nowrap transition lg:justify-start lg:gap-2.5 lg:px-4 lg:py-2.5 lg:text-[13px] hover:-translate-y-px hover:border-brand-mist/50 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-lime motion-reduce:transition-none ${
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
			className={`flex items-baseline border-l-2 px-2.5 transition-colors lg:px-3.5 duration-[1400ms] motion-reduce:transition-none ${
				fresh ? "border-brand-lime bg-brand-lime/10" : "border-transparent"
			}`}
			data-fresh={fresh || undefined}
		>
			<span
				aria-hidden
				className="mr-2.5 w-4 shrink-0 select-none text-right text-brand-mist/40 lg:mr-3.5 lg:w-5"
			>
				{number}
			</span>
			<span className="min-w-0 whitespace-pre-wrap break-words lg:whitespace-pre lg:break-normal">
				{children}
			</span>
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

const hitArea =
	"relative inline-block min-h-8 rounded-sm bg-brand-amber/10 leading-8 decoration-brand-amber hover:bg-brand-amber/20 focus-visible:outline-2 focus-visible:outline-brand-amber motion-safe:animate-pop";

const CASCADE_MS = 90;

function PxSlider({
	value,
	index,
	label,
	order,
	hand,
	onHandEnd,
	onChange,
}: {
	value: string;
	index: number;
	label: string;
	order: number;
	hand: boolean;
	onHandEnd: () => void;
	onChange: (value: string) => void;
}) {
	const [min, max] = LIMITS[label.split(" ")[0]] ?? [0, 999];
	const number = pxNumbers(value)[index];
	const drag = useRef<{ x: number; value: string } | null>(null);

	return (
		<span
			role="slider"
			tabIndex={0}
			aria-label={label}
			aria-valuenow={number}
			aria-valuemin={min}
			aria-valuemax={max}
			aria-valuetext={`${number}px`}
			onPointerDown={(event) => {
				event.preventDefault();
				event.currentTarget.setPointerCapture(event.pointerId);
				event.currentTarget.focus();
				drag.current = { x: event.clientX, value };
			}}
			onPointerMove={(event) => {
				const start = drag.current;
				if (!start) return;
				const steps = Math.trunc((event.clientX - start.x) / DRAG_PX);
				onChange(nudgePx(start.value, index, steps, min, max));
			}}
			onPointerUp={() => {
				drag.current = null;
			}}
			onPointerCancel={() => {
				drag.current = null;
			}}
			onKeyDown={(event) => {
				const step = event.shiftKey ? 10 : 1;
				const delta =
					event.key === "ArrowRight" || event.key === "ArrowUp"
						? step
						: event.key === "ArrowLeft" || event.key === "ArrowDown"
							? -step
							: 0;
				if (!delta) return;
				event.preventDefault();
				onChange(nudgePx(value, index, delta, min, max));
			}}
			style={{ animationDelay: `${order * CASCADE_MS}ms` }}
			className={`${hitArea} cursor-ew-resize touch-none select-none underline decoration-dashed decoration-1 underline-offset-4`}
		>
			{number}px
			{hand && (
				<span
					aria-hidden
					onAnimationEnd={onHandEnd}
					className="pointer-events-none absolute top-full left-1/2 -mt-2 -ml-2 text-base leading-none no-underline opacity-0 animate-hand motion-reduce:hidden"
				>
					👆
				</span>
			)}
		</span>
	);
}

function HexPicker({
	hex,
	label,
	order,
	onChange,
}: {
	hex: string;
	label: string;
	order: number;
	onChange: (hex: string) => void;
}) {
	const input = useRef<HTMLInputElement>(null);

	function open() {
		const element = input.current;
		if (!element) return;
		try {
			element.showPicker();
		} catch {
			element.click();
		}
	}

	return (
		<>
			<button
				type="button"
				onClick={open}
				aria-label={`${label}: ${hex}`}
				style={{ animationDelay: `${order * CASCADE_MS}ms` }}
				className={`${hitArea} cursor-pointer`}
			>
				<span
					aria-hidden
					className="mr-1 inline-block h-2.5 w-2.5 rounded-[2px] align-middle ring-1 ring-white/25"
					style={{ background: hex }}
				/>
				<span className="underline decoration-dashed decoration-1 underline-offset-4">
					{hex}
				</span>
			</button>
			<input
				ref={input}
				type="color"
				tabIndex={-1}
				aria-hidden
				value={hex.toLowerCase()}
				onChange={(event) => {
					if (isHex(event.target.value)) onChange(event.target.value);
				}}
				className="pointer-events-none inline-block size-0 border-0 p-0 align-top opacity-0"
			/>
		</>
	);
}

function countControls(value: string) {
	return value.split(TOKEN).filter((part) => TOKEN.test(part)).length;
}

function TweakValue({
	property,
	value,
	order,
	hand,
	onHandEnd,
	onChange,
	onColor,
}: {
	property: string;
	value: string;
	order: number;
	hand: boolean;
	onHandEnd: () => void;
	onChange: (value: string) => void;
	onColor: (hex: string) => void;
}) {
	const total = pxNumbers(value).length;
	const parts: ReactNode[] = [];
	let pxIndex = 0;
	let control = order;
	value.split(TOKEN).forEach((part, key) => {
		if (isHex(part)) {
			parts.push(
				<HexPicker
					key={key}
					hex={part}
					label={property}
					order={control}
					onChange={onColor}
				/>,
			);
			control += 1;
		} else if (/^-?\d+px$/.test(part)) {
			parts.push(
				<PxSlider
					key={key}
					value={value}
					index={pxIndex}
					label={total > 1 ? `${property} ${pxIndex + 1}/${total}` : property}
					order={control}
					hand={hand && pxIndex === 0}
					onHandEnd={onHandEnd}
					onChange={onChange}
				/>,
			);
			pxIndex += 1;
			control += 1;
		} else if (part) {
			parts.push(part);
		}
	});
	return <span className="text-[#f5c76e]">{parts}</span>;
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

function renderLine(line: XrayLine, value?: ReactNode) {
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
				{value ?? <ColorValue value={line.value} />};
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
	const [fresh, setFresh] = useState<string[]>([]);
	const [copied, setCopied] = useState(false);
	const [tab, setTab] = useState<Tab>("css");
	const [started, setStarted] = useState(false);
	const [free, setFree] = useState(false);
	const [hand, setHand] = useState(false);
	const [notice, setNotice] = useState("");
	const buttonRef = useRef<HTMLButtonElement>(null);
	const doneRef = useRef<HTMLButtonElement>(null);
	const inviteRef = useRef<HTMLButtonElement>(null);
	const codeRef = useRef<HTMLDivElement>(null);
	const closeRef = useRef<HTMLButtonElement>(null);
	const startRef = useRef<HTMLButtonElement>(null);

	const current = XRAY_STEPS[step];
	const lines = cssLines(state);
	const lineCount = lines.length + 1;
	const isLast = step === XRAY_STEPS.length - 1;
	const source = buildSource(state);
	const tweakCount = countTweaks(state);
	const freeMode = finished && free;
	const editing = freeMode && tab === "css";

	const keys: (string | undefined)[] = [];
	const orders: number[] = [];
	const effective = new Map<string, string>();
	let selector = "";
	let controls = 0;
	let handLine = -1;
	for (const [index, line] of lines.entries()) {
		if (line.kind === "open") selector = line.selector;
		const key =
			line.kind === "decl" ? tweakKey(selector, line.property) : undefined;
		orders.push(controls);
		if (key && line.kind === "decl") {
			effective.set(key, line.value);
			controls += countControls(line.value);
			if (handLine < 0 && pxNumbers(line.value).length > 0) handLine = index;
		}
		keys.push(key);
	}
	const read = (rule: string, property: string) =>
		effective.get(tweakKey(rule, property));
	const firstPx = (value: string | undefined, fallback: number) =>
		(value ? pxNumbers(value)[0] : undefined) ?? fallback;
	const shadow = read(".botao", "box-shadow");
	const background = read(".botao", "background");

	useEffect(() => {
		if (fresh.length === 0) return;
		const box = codeRef.current;
		const line = box?.querySelector<HTMLElement>("[data-fresh]");
		if (box && line) {
			const top = line.offsetTop;
			const bottom = top + line.offsetHeight;
			if (top < box.scrollTop || bottom > box.scrollTop + box.clientHeight) {
				const reduce = window.matchMedia(
					"(prefers-reduced-motion: reduce)",
				).matches;
				box.scrollTo({
					top: Math.max(0, top - box.clientHeight / 3),
					behavior: reduce ? "auto" : "smooth",
				});
			}
		}
		const timer = window.setTimeout(() => setFresh([]), HIGHLIGHT_MS);
		return () => window.clearTimeout(timer);
	}, [fresh]);

	useEffect(() => {
		if (!started || !window.matchMedia(MOBILE).matches) return;
		const root = document.documentElement;
		const previous = root.style.overflow;
		root.style.overflow = "hidden";
		closeRef.current?.focus();
		function onKey(event: KeyboardEvent) {
			if (event.key === "Escape") close();
		}
		window.addEventListener("keydown", onKey);
		return () => {
			root.style.overflow = previous;
			window.removeEventListener("keydown", onKey);
		};
	}, [started]);

	useEffect(() => {
		if (!copied) return;
		const timer = window.setTimeout(() => setCopied(false), COPIED_MS);
		return () => window.clearTimeout(timer);
	}, [copied]);

	function apply(patch: Partial<XrayState>, highlight: string) {
		setState((previous) => ({ ...previous, ...patch }));
		setFresh([highlight]);
		setAnswered(true);
	}

	function changeText(value: string) {
		setDraft(value);
		const text = cleanText(value);
		if (text) apply({ text }, "text");
		else setAnswered(false);
	}

	function tweak(key: string, value: string) {
		if (effective.get(key) === value) return;
		setState((previous) => ({
			...previous,
			tweaks: { ...previous.tweaks, [key]: value },
		}));
		setFresh([key]);
	}

	function tweakEdge(hex: string) {
		const key = tweakKey(".botao", "box-shadow");
		const value = effective.get(key);
		if (!value) return;
		tweak(key, replaceHex(value, hex));
		setFresh([key, tweakKey(".botao:active", "box-shadow")]);
	}

	function tweakColor(key: string, property: string, hex: string) {
		if (property === "box-shadow") tweakEdge(hex);
		else tweak(key, hex);
	}

	function resetTweaks() {
		setFresh(Object.keys(state.tweaks));
		setState((previous) => ({ ...previous, tweaks: {} }));
	}

	function enterFree() {
		setFree(true);
		setTab("css");
		setNotice(t("xray.freeOn"));
		let seen = true;
		try {
			seen = window.localStorage.getItem(HAND_KEY) === "true";
			window.localStorage.setItem(HAND_KEY, "true");
		} catch {}
		const reduce = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		setHand(!seen && !reduce);
		window.setTimeout(() => doneRef.current?.focus(), 0);
	}

	function leaveFree() {
		setFree(false);
		setHand(false);
		setNotice(t("xray.freeOff"));
		window.setTimeout(() => inviteRef.current?.focus(), 0);
	}

	function next() {
		if (!answered) return;
		if (!isLast) {
			const following = XRAY_STEPS[step + 1];
			setStep(step + 1);
			setAnswered(following === "text");
			if (following === "text") setDraft(state.text);
			return;
		}
		setFinished(true);
		setTab("css");
		markVerified(CLAIM_SLUG);
	}

	function close() {
		setStarted(false);
		window.setTimeout(() => startRef.current?.focus(), 0);
	}

	function restart() {
		setState(initialState(t("xray.defaultText")));
		setStep(0);
		setAnswered(false);
		setFinished(false);
		setDraft("");
		setCopied(false);
		setTab("css");
		setFree(false);
		setHand(false);
		setNotice("");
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
		"--bg": background ?? "#3a3a42",
		"--fg": read(".botao", "color") ?? "#cfcfc8",
		"--edge": (shadow && firstHex(shadow)) ?? state.color?.edge ?? "#555555",
		"--r": read(".botao", "border-radius") ?? "6px",
		"--pad": read(".botao", "padding") ?? DEFAULT_PADDING,
		"--lift": state.depth ? `${-firstPx(shadow, 6)}px` : "0px",
		"--press": state.depth
			? `${-firstPx(read(".botao:active", "box-shadow"), 2)}px`
			: "0px",
		"--ty": state.depth
			? `${firstPx(read(".botao", "transform"), -2) + 2}px`
			: "0px",
		"--ty-on": state.depth
			? `${firstPx(read(".botao:active", "transform"), 2) - 2}px`
			: "0px",
		"--sh": state.depth ? "4px" : "0px",
		"--depth": state.depth ? "1" : "0",
		"--ring": `3px solid ${background ?? "#c6f432"}`,
	} as CSSProperties;

	const textEmpty = current === "text" && !cleanText(draft);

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

	const nextButton = (
		<button
			type="button"
			onClick={next}
			disabled={!answered}
			className="shrink-0 whitespace-nowrap rounded-full bg-brand-lime px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-brand-charcoal transition hover:translate-x-0.5 disabled:cursor-default disabled:opacity-25 disabled:hover:translate-x-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-lime lg:px-5 lg:py-2.5 lg:text-xs"
		>
			{isLast ? t("xray.stampAction") : t("xray.next")}
		</button>
	);

	return (
		<>
			{!started && (
				<button
					ref={startRef}
					type="button"
					onClick={() => setStarted(true)}
					className="w-full rounded-full bg-brand-lime py-4 font-mono text-sm uppercase tracking-[0.15em] text-brand-charcoal transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime md:w-auto md:px-12 lg:hidden"
				>
					{t("xray.start")}
				</button>
			)}
			<div
				className={`${started ? "fixed inset-0 z-40 flex h-dvh w-full max-w-[100vw]" : "hidden"} flex-col overflow-clip bg-brand-charcoal lg:static lg:z-auto lg:grid lg:h-full lg:max-h-[52rem] lg:min-h-[26rem] lg:grid-cols-[minmax(17rem,21rem)_minmax(0,1.15fr)_minmax(0,1fr)] lg:rounded-2xl lg:border lg:border-brand-line`}
			>
				<div className="flex shrink-0 flex-col pt-[env(safe-area-inset-top)] lg:min-h-0 lg:shrink lg:border-r lg:border-brand-line lg:pt-0">
					<div className="flex items-center gap-3 border-b border-brand-line px-4 py-2.5 lg:gap-4 lg:px-5 lg:py-3.5">
						<button
							ref={closeRef}
							type="button"
							onClick={close}
							aria-label={t("xray.close")}
							className="-ml-1 grid h-8 w-8 shrink-0 place-items-center rounded-full font-mono text-sm text-brand-mist transition hover:text-brand-ivory focus-visible:outline-2 focus-visible:outline-brand-lime lg:hidden"
						>
							✕
						</button>
						<span
							className={`hidden font-mono text-[11px] uppercase tracking-[0.25em] text-brand-amber ${freeMode ? "" : "lg:inline"}`}
						>
							{t("xray.eyebrow")}
						</span>
						{freeMode ? (
							<>
								<span className="min-w-0 flex-1 truncate font-mono text-[11px] uppercase tracking-[0.2em] text-brand-amber">
									{t("xray.freeMode")}
								</span>
								<button
									ref={doneRef}
									type="button"
									onClick={leaveFree}
									className="min-h-8 shrink-0 whitespace-nowrap rounded-full bg-brand-amber px-4 py-1.5 lg:-my-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-brand-charcoal transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-amber"
								>
									{t("xray.freeDone")}
								</button>
							</>
						) : (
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
						)}
						{!finished && <span className="lg:hidden">{nextButton}</span>}
					</div>

					<div
						key={finished ? "done" : current}
						className="flex flex-1 flex-col gap-2.5 px-4 py-3 transition duration-300 ease-out starting:translate-x-6 starting:opacity-0 motion-reduce:transition-none lg:gap-5 lg:px-5 lg:py-5 lg:overflow-y-auto"
					>
						<div className="lg:grid lg:grid-cols-1 lg:items-start lg:gap-3">
							<span
								aria-hidden
								className="hidden lg:block font-display text-6xl leading-[0.8] font-medium tracking-tighter text-transparent [-webkit-text-stroke:1.5px_var(--color-brand-lime)]"
							>
								{finished ? "✓" : String(step + 1).padStart(2, "0")}
							</span>
							<div aria-live="polite">
								<p className="sr-only font-mono text-[11px] uppercase tracking-[0.2em] text-brand-mist lg:not-sr-only">
									{finished
										? t("xray.doneEyebrow")
										: t("xray.missionOf", {
												current: step + 1,
												total: XRAY_STEPS.length,
											})}
								</p>
								<h2 className="font-display text-base font-medium uppercase leading-tight tracking-tight lg:mt-1 lg:text-xl">
									<span
										aria-hidden
										className="mr-2 font-mono text-[11px] font-normal text-brand-amber lg:hidden"
									>
										{finished ? "✓" : `${step + 1}/${XRAY_STEPS.length}`}
									</span>
									{finished
										? t("xray.doneTitle")
										: t(`xray.missions.${current}.title`)}
								</h2>
								<p className="mt-1.5 hidden text-sm leading-relaxed text-brand-mist lg:block">
									{finished
										? t("xray.doneText")
										: t(`xray.missions.${current}.description`)}
								</p>
							</div>
						</div>

						{!finished && (
							<div
								className={
									current === "text"
										? "flex flex-wrap items-center gap-2"
										: "grid auto-cols-fr grid-flow-col gap-1.5 lg:flex lg:flex-wrap lg:items-center lg:gap-2"
								}
							>
								{current === "color" &&
									XRAY_COLORS.map((color) => (
										<Choice
											key={color.id}
											selected={state.color?.id === color.id}
											onClick={() => apply({ color }, "color")}
										>
											<span
												aria-hidden
												className="h-5 w-5 shrink-0 rounded-[5px] lg:h-[18px] lg:w-[18px] shadow-[inset_0_-3px_0_rgba(0,0,0,0.25)]"
												style={{ background: color.bg }}
											/>
											<span className="sr-only lg:not-sr-only">
												{t(`xray.colors.${color.id}`)}
											</span>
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
										<div className="relative flex min-w-0 flex-1">
											<input
												id="xray-text"
												value={draft}
												maxLength={XRAY_TEXT_MAX}
												placeholder={t("xray.textPlaceholder")}
												autoFocus
												autoComplete="off"
												enterKeyHint="next"
												aria-invalid={textEmpty ? true : undefined}
												aria-describedby={
													textEmpty ? "xray-text-error" : undefined
												}
												onFocus={(event) => event.currentTarget.select()}
												onChange={(event) => changeText(event.target.value)}
												onKeyDown={(event) => {
													if (event.key === "Enter") next();
												}}
												className="w-full min-w-0 rounded-xl border border-brand-lime bg-brand-graphite px-4 py-2 font-mono text-base text-brand-ivory placeholder:text-brand-mist/50 lg:py-2.5 lg:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-lime"
											/>
											{textEmpty && (
												<p
													id="xray-text-error"
													role="alert"
													className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-brand-alert"
												>
													{t("xray.textError")}
												</p>
											)}
										</div>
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

						{freeMode && (
							<div className="flex flex-col items-start gap-1 font-mono text-[11px] text-brand-mist">
								<p className="flex flex-wrap gap-x-3">
									<span>{t("xray.freeHint")}</span>
									{tweakCount > 0 && (
										<span className="text-brand-amber">
											{t("xray.tweaks", { count: tweakCount })}
										</span>
									)}
								</p>
								<button
									type="button"
									onClick={resetTweaks}
									disabled={tweakCount === 0}
									className="-ml-1 min-h-8 rounded-full px-1 text-brand-ivory transition-colors hover:text-brand-amber disabled:text-brand-mist/50 disabled:hover:text-brand-mist/50 focus-visible:outline-2 focus-visible:outline-brand-amber"
								>
									{t("xray.resetTweaks")}
								</button>
							</div>
						)}

						{finished && !freeMode && (
							<div className="flex flex-col gap-3">
								<p className="hidden text-sm text-brand-ivory/85 lg:block">
									{t("xray.outText")}
								</p>
								<div className="flex flex-nowrap gap-2">
									<button
										type="button"
										onClick={copy}
										className={`flex-1 whitespace-nowrap rounded-full px-4 py-2.5 font-mono lg:flex-none text-xs uppercase tracking-[0.1em] transition focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-lime ${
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
										className="flex-1 whitespace-nowrap rounded-full border border-brand-line px-4 lg:flex-none py-2.5 font-mono text-xs uppercase tracking-[0.1em] text-brand-ivory transition hover:border-brand-lime focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-lime"
									>
										{t("xray.restart")}
									</button>
								</div>
								<button
									ref={inviteRef}
									type="button"
									onClick={enterFree}
									className="group relative flex w-full items-center gap-3 overflow-hidden rounded-xl border border-brand-amber/70 bg-brand-amber/[0.06] px-3 py-2.5 text-left transition hover:bg-brand-amber/[0.12] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-amber"
								>
									<span
										aria-hidden
										className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-amber text-sm text-brand-charcoal"
									>
										✎
									</span>
									<span className="min-w-0 flex-1">
										<span className="block text-balance font-display text-xs font-medium uppercase leading-tight text-brand-ivory">
											{t("xray.freeInviteTitle")}
										</span>
										<span className="mt-0.5 block font-mono text-[11px] text-brand-mist">
											{t("xray.freeInviteText")}
										</span>
									</span>
									<span
										aria-hidden
										className="shrink-0 font-mono text-brand-amber transition-transform group-hover:translate-x-0.5"
									>
										→
									</span>
									<span
										aria-hidden
										className="pointer-events-none absolute inset-y-0 left-0 w-1/4 -skew-x-12 bg-linear-to-r from-transparent via-brand-amber/25 to-transparent motion-safe:animate-shine motion-reduce:hidden"
									/>
								</button>
							</div>
						)}
						<span role="status" className="sr-only">
							{copied ? t("xray.copiedNotice") : notice}
						</span>
					</div>

					<div className="hidden items-center justify-between gap-3 border-t border-brand-line px-5 py-3 lg:flex">
						<p className="font-mono text-[11px] leading-snug text-brand-mist">
							<span className="text-brand-lime">
								{t("xray.lines", { count: lineCount })}
							</span>
							<br />
							{freeMode && tweakCount > 0
								? t("xray.tweaks", { count: tweakCount })
								: t("xray.typed")}
						</p>
						{!finished && nextButton}
					</div>
				</div>

				<div className="order-3 flex min-h-0 flex-1 flex-col border-t border-brand-line bg-[#0b0b0d] lg:order-none lg:border-t-0 lg:border-r">
					<div className="flex items-center gap-1.5 border-b border-brand-line px-3 py-2 font-mono text-[11px] lg:py-2.5">
						<span
							aria-hidden
							className="hidden h-2 w-2 rounded-full bg-brand-line lg:block"
						/>
						<span
							aria-hidden
							className="hidden h-2 w-2 rounded-full bg-brand-line lg:block"
						/>
						<span
							aria-hidden
							className="mr-1.5 hidden h-2 w-2 rounded-full bg-brand-line lg:block"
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
						{!(freeMode && tweakCount > 0) && (
							<span className="ml-auto whitespace-nowrap pl-2 text-brand-mist lg:hidden">
								{t("xray.linesShort", { count: lineCount })}
							</span>
						)}
					</div>
					<div
						ref={codeRef}
						className="relative flex-1 overflow-x-hidden overflow-y-auto py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] font-mono text-[11.5px] leading-[1.7] lg:overflow-auto lg:py-3 lg:text-[12.5px] lg:leading-[1.8]"
					>
						{tab === "html" && finished ? (
							<pre className="whitespace-pre-wrap break-words px-3 text-brand-ivory/90 lg:whitespace-pre lg:break-normal lg:px-4">
								{source}
							</pre>
						) : (
							<>
								{lines.map((line, index) => {
									const key = keys[index];
									return (
										<CodeLine
											key={`${index}-${line.kind}`}
											number={index + 1}
											fresh={
												(line.group !== undefined &&
													fresh.includes(line.group)) ||
												(key !== undefined && fresh.includes(key))
											}
										>
											{renderLine(
												line,
												editing && key && line.kind === "decl" ? (
													<TweakValue
														property={line.property}
														value={line.value}
														order={orders[index]}
														hand={hand && index === handLine}
														onHandEnd={() => setHand(false)}
														onChange={(value) => tweak(key, value)}
														onColor={(hex) =>
															tweakColor(key, line.property, hex)
														}
													/>
												) : undefined,
											)}
										</CodeLine>
									);
								})}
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

				<div className="relative order-2 flex h-44 shrink-0 items-center md:h-60 justify-center overflow-hidden border-t border-brand-line bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,#24242b_0%,var(--color-brand-charcoal)_75%)] lg:order-none lg:h-auto lg:min-h-0 lg:border-t-0">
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
						className="group relative cursor-pointer rounded-(--r) border-0 bg-transparent p-0 outline-offset-[6px] translate-y-(--ty) transition-[filter] hover:brightness-110 active:translate-y-(--ty-on) focus:outline-none focus-visible:[outline:var(--ring)]"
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
								<Tag className="top-1/2 -left-14 -translate-y-1/2">
									↔ {padX}
								</Tag>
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
						<span
							className={`absolute top-4 right-4 rotate-[-9deg] ${freeMode ? "opacity-15" : ""} border-2 border-brand-lime px-2.5 py-1 font-mono text-xs uppercase tracking-[0.2em] text-brand-lime outline outline-offset-[3px] outline-brand-lime transition duration-400 ease-[cubic-bezier(0.5,1.8,0.6,1)] starting:scale-[2.4] starting:opacity-0 motion-reduce:transition-none`}
						>
							✓ {t("xray.verified")}
						</span>
					)}
				</div>
			</div>
		</>
	);
}
