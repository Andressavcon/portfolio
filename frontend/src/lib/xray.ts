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

export type XrayState = {
	color: XrayColor | null;
	shape: XrayShape | null;
	size: XraySize | null;
	text: string;
	depth: boolean;
};

export type XrayGroup = "color" | "shape" | "size" | "depth";

export type XrayLine =
	| { kind: "open"; selector: string; group?: XrayGroup }
	| { kind: "decl"; property: string; value: string; group?: XrayGroup }
	| { kind: "close"; group?: XrayGroup };

export function cleanText(value: string) {
	return value.trim().slice(0, XRAY_TEXT_MAX);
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
