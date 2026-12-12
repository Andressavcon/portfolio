export const XRAY_STEPS = ["color", "shape", "size", "text", "depth"] as const;

export type XrayStep = (typeof XRAY_STEPS)[number];

export type XrayColor = {
	id: "lime" | "amber" | "coral" | "ivory";
	bg: string;
	edge: string;
	fg: string;
};

export type XrayShape = {
	id: "square" | "rounded" | "pill";
	radius: string;
};

export const XRAY_COLORS: XrayColor[] = [
	{ id: "lime", bg: "#c6f432", edge: "#7d9c12", fg: "#0e0e10" },
	{ id: "amber", bg: "#f2a93b", edge: "#a8690f", fg: "#0e0e10" },
	{ id: "coral", bg: "#ff5f4f", edge: "#b2342a", fg: "#ffffff" },
	{ id: "ivory", bg: "#f4efe6", edge: "#a9a596", fg: "#0e0e10" },
];

export const XRAY_SHAPES: XrayShape[] = [
	{ id: "square", radius: "4px" },
	{ id: "rounded", radius: "14px" },
	{ id: "pill", radius: "999px" },
];

export type XraySize = {
	id: "small" | "medium" | "large";
	padding: string;
};

export const XRAY_SIZES: XraySize[] = [
	{ id: "small", padding: "10px 24px" },
	{ id: "medium", padding: "14px 38px" },
	{ id: "large", padding: "18px 52px" },
];

export const DEFAULT_PADDING = "14px 38px";

export const XRAY_TEXT_MAX = 16;

export type XrayTweaks = Record<string, string>;

export type XrayState = {
	color: XrayColor | null;
	shape: XrayShape | null;
	size: XraySize | null;
	text: string;
	depth: boolean;
	tweaks: XrayTweaks;
};

export type XrayGroup = "color" | "shape" | "size" | "depth";

export type XrayLine =
	| { kind: "open"; selector: string; group?: XrayGroup }
	| { kind: "decl"; property: string; value: string; group?: XrayGroup }
	| { kind: "close"; group?: XrayGroup };

export function cleanText(value: string) {
	return value.trim().slice(0, XRAY_TEXT_MAX);
}

const PX = /-?\d+px/g;
const HEX_ANY = /#[0-9a-f]{6}/gi;

export function isHex(value: string) {
	return /^#[0-9a-f]{6}$/i.test(value);
}

export function pxNumbers(value: string) {
	return [...value.matchAll(PX)].map((match) => parseInt(match[0], 10));
}

export function nudgePx(
	value: string,
	index: number,
	delta: number,
	min = 0,
	max = 999,
) {
	let position = -1;
	return value.replace(PX, (match) => {
		position += 1;
		if (position !== index) return match;
		const next = Math.min(max, Math.max(min, parseInt(match, 10) + delta));
		return `${next}px`;
	});
}

export function replaceHex(value: string, hex: string) {
	if (!isHex(hex)) return value;
	return value.replace(HEX_ANY, hex.toLowerCase());
}

export function firstHex(value: string) {
	return value.match(HEX_ANY)?.[0] ?? null;
}

const shapeOf = (value: string) =>
	value.replace(PX, "0px").replace(HEX_ANY, "#000000");

export function tweakKey(selector: string, property: string) {
	return `${selector} ${property}`;
}

const decl = (
	property: string,
	value: string,
	group?: XrayGroup,
): XrayLine => ({
	kind: "decl",
	property,
	value,
	group,
});

export function cssLines(state: XrayState): XrayLine[] {
	return applyTweaks(baseLines(state), state.tweaks);
}

function applyTweaks(lines: XrayLine[], tweaks: XrayTweaks): XrayLine[] {
	let selector = "";
	let edge: string | null = null;
	return lines.map((line) => {
		if (line.kind === "open") selector = line.selector;
		if (line.kind !== "decl") return line;
		const tweak = tweaks[tweakKey(selector, line.property)];
		let value =
			tweak !== undefined && shapeOf(tweak) === shapeOf(line.value)
				? tweak
				: line.value;
		if (line.property === "box-shadow") {
			if (edge) value = replaceHex(value, edge);
			else edge = firstHex(value);
		}
		return value === line.value ? line : { ...line, value };
	});
}

export function countTweaks(state: XrayState) {
	const base = baseLines(state);
	const tweaked = cssLines(state);
	let selector = "";
	return base.filter((line, index) => {
		if (line.kind === "open") selector = line.selector;
		const after = tweaked[index];
		return (
			line.kind === "decl" &&
			after.kind === "decl" &&
			tweakKey(selector, line.property) in state.tweaks &&
			after.value !== line.value
		);
	}).length;
}

function baseLines(state: XrayState): XrayLine[] {
	const edge = state.color?.edge ?? "#555555";
	const lines: XrayLine[] = [
		{ kind: "open", selector: ".botao" },
		decl("border", "none"),
		decl("cursor", "pointer"),
		decl("padding", state.size?.padding ?? DEFAULT_PADDING, "size"),
	];

	if (state.color) {
		lines.push(
			decl("background", state.color.bg, "color"),
			decl("color", state.color.fg, "color"),
		);
	}
	if (state.shape) {
		lines.push(decl("border-radius", state.shape.radius, "shape"));
	}
	if (state.depth) {
		lines.push(
			decl("box-shadow", `0 6px 0 ${edge}`, "depth"),
			decl("transform", "translateY(-2px)", "depth"),
			decl("transition", "transform 0.1s, box-shadow 0.1s", "depth"),
		);
	}
	lines.push({ kind: "close" });

	if (state.depth) {
		lines.push(
			{ kind: "open", selector: ".botao:active", group: "depth" },
			decl("box-shadow", `0 2px 0 ${edge}`, "depth"),
			decl("transform", "translateY(2px)", "depth"),
			{ kind: "close", group: "depth" },
		);
	}
	return lines;
}

function escapeHtml(value: string) {
	return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

export function cssText(lines: XrayLine[]) {
	return lines
		.map((line) => {
			if (line.kind === "open") return `${line.selector} {`;
			if (line.kind === "decl") return `  ${line.property}: ${line.value};`;
			return "}";
		})
		.join("\n");
}

export function buildSource(state: XrayState) {
	return `<style>\n${cssText(cssLines(state))}\n</style>\n\n<button class="botao">${escapeHtml(state.text)}</button>\n`;
}

export function declMap(lines: XrayLine[]) {
	const values = new Map<string, string>();
	let selector = "";
	for (const line of lines) {
		if (line.kind === "open") selector = line.selector;
		if (line.kind === "decl")
			values.set(tweakKey(selector, line.property), line.value);
	}
	return values;
}

export function buttonVars(state: XrayState): Record<string, string> {
	const values = declMap(cssLines(state));
	const read = (rule: string, property: string) =>
		values.get(tweakKey(rule, property));
	const firstPx = (value: string | undefined, fallback: number) =>
		(value ? pxNumbers(value)[0] : undefined) ?? fallback;
	const shadow = read(".botao", "box-shadow");
	const background = read(".botao", "background");

	return {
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
	};
}
