import { describe, expect, it } from "vitest";

import {
	XRAY_COLORS,
	XRAY_SHAPES,
	XRAY_SIZES,
	buildSource,
	cleanText,
	cssLines,
	cssText,
	type XrayState,
} from "./xray";

const empty: XrayState = {
	color: null,
	shape: null,
	size: null,
	text: "Botão",
	depth: false,
};

describe("cssLines", () => {
	it("starts with what every button needs", () => {
		const declarations = cssLines(empty).flatMap((line) =>
			line.kind === "decl" ? [`${line.property}: ${line.value}`] : [],
		);
		expect(declarations).toEqual([
			"border: none",
			"cursor: pointer",
			"padding: 14px 38px",
		]);
	});

	it("adds one line per simple choice", () => {
		const before = cssLines(empty).length;
		const after = cssLines({
			...empty,
			color: XRAY_COLORS[0],
			shape: XRAY_SHAPES[2],
		}).length;
		expect(after - before).toBe(3);
	});

	it("swaps the padding instead of adding a new line", () => {
		const lines = cssLines({ ...empty, size: XRAY_SIZES[0] });
		const paddings = lines.filter(
			(line) => line.kind === "decl" && line.property === "padding",
		);
		expect(paddings).toEqual([
			{ kind: "decl", property: "padding", value: "10px 24px", group: "size" },
		]);
	});

	it("adds the pressed state with depth", () => {
		const lines = cssLines({ ...empty, color: XRAY_COLORS[1], depth: true });
		const selectors = lines.flatMap((line) =>
			line.kind === "open" ? [line.selector] : [],
		);
		expect(selectors).toEqual([".botao", ".botao:active"]);
	});
});

describe("cleanText", () => {
	it("trims and limits the length", () => {
		expect(cleanText("   Maré   ")).toBe("Maré");
		expect(cleanText("a".repeat(30))).toHaveLength(16);
	});
});

describe("buildSource", () => {
	it("copies exactly what the editor shows", () => {
		const state = {
			...empty,
			color: XRAY_COLORS[0],
			size: XRAY_SIZES[2],
			depth: true,
		};
		const source = buildSource(state);
		expect(source).toContain(cssText(cssLines(state)));
		expect(
			source.split("\n").filter((line) => line.startsWith("  ")).length,
		).toBe(cssLines(state).filter((line) => line.kind === "decl").length);
		expect(source).toContain('<button class="botao">Botão</button>');
	});

	it("escapes the button text", () => {
		const source = buildSource({ ...empty, text: "<b>oi</b>" });
		expect(source).not.toContain("<b>");
		expect(source).toContain("&#60;b&#62;oi&#60;/b&#62;");
	});
});
