import { describe, expect, it } from "vitest";

import {
	XRAY_COLORS,
	XRAY_SHAPES,
	XRAY_SIZES,
	buildSource,
	buttonVars,
	cleanText,
	countTweaks,
	cssLines,
	cssText,
	isHex,
	nudgePx,
	tweakKey,
	type XrayState,
} from "./xray";

const empty: XrayState = {
	color: null,
	shape: null,
	size: null,
	text: "Botão",
	depth: false,
	tweaks: {},
};

const declValue = (state: XrayState, selector: string, property: string) => {
	let current = "";
	for (const line of cssLines(state)) {
		if (line.kind === "open") current = line.selector;
		if (
			line.kind === "decl" &&
			current === selector &&
			line.property === property
		)
			return line.value;
	}
	return undefined;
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

describe("nudgePx", () => {
	it("changes only the chosen number", () => {
		expect(nudgePx("14px 38px", 0, 1)).toBe("15px 38px");
		expect(nudgePx("14px 38px", 1, -10)).toBe("14px 28px");
		expect(nudgePx("0 6px 0 #a8690f", 0, 2)).toBe("0 8px 0 #a8690f");
		expect(nudgePx("translateY(-2px)", 0, -3, -40, 40)).toBe(
			"translateY(-5px)",
		);
	});

	it("respects the limits", () => {
		expect(nudgePx("2px 38px", 0, -10)).toBe("0px 38px");
		expect(nudgePx("995px", 0, 10)).toBe("999px");
		expect(nudgePx("14px 38px", 5, 1)).toBe("14px 38px");
	});
});

describe("isHex", () => {
	it("accepts only #rrggbb", () => {
		expect(isHex("#c6f432")).toBe(true);
		expect(isHex("#C6F432")).toBe(true);
		expect(isHex("#fff")).toBe(false);
		expect(isHex("red")).toBe(false);
		expect(isHex("#c6f432; color: red")).toBe(false);
	});
});

describe("tweaks", () => {
	const built: XrayState = {
		...empty,
		color: XRAY_COLORS[1],
		shape: XRAY_SHAPES[1],
		depth: true,
	};

	it("apply on top of the missions", () => {
		const state = {
			...built,
			tweaks: {
				[tweakKey(".botao", "padding")]: "20px 38px",
				[tweakKey(".botao", "background")]: "#123456",
			},
		};
		expect(declValue(state, ".botao", "padding")).toBe("20px 38px");
		expect(declValue(state, ".botao", "background")).toBe("#123456");
		expect(declValue(state, ".botao", "border-radius")).toBe("14px");
		expect(countTweaks(state)).toBe(2);
	});

	it("ignore values that do not match the line", () => {
		const state = {
			...built,
			tweaks: {
				[tweakKey(".botao", "padding")]: "1px; color: red",
				[tweakKey(".botao", "background")]: "url(x)",
			},
		};
		expect(declValue(state, ".botao", "padding")).toBe("14px 38px");
		expect(declValue(state, ".botao", "background")).toBe("#f2a93b");
		expect(countTweaks(state)).toBe(0);
	});

	it("keep the pressed edge in the same color", () => {
		const state = {
			...built,
			tweaks: { [tweakKey(".botao", "box-shadow")]: "0 9px 0 #123456" },
		};
		expect(declValue(state, ".botao:active", "box-shadow")).toBe(
			"0 2px 0 #123456",
		);
		expect(countTweaks(state)).toBe(1);
	});

	it("go into the copied code", () => {
		const state = {
			...built,
			tweaks: { [tweakKey(".botao", "border-radius")]: "22px" },
		};
		const source = buildSource(state);
		expect(source).toContain("  border-radius: 22px;");
		expect(source).not.toContain("border-radius: 14px");
	});
});

describe("buttonVars", () => {
	it("starts as a flat gray button", () => {
		expect(buttonVars(empty)).toMatchObject({
			"--bg": "#3a3a42",
			"--pad": "14px 38px",
			"--depth": "0",
			"--lift": "0px",
		});
	});

	it("follows the missions and the tweaks", () => {
		const vars = buttonVars({
			...empty,
			color: XRAY_COLORS[1],
			shape: XRAY_SHAPES[1],
			depth: true,
			tweaks: {
				[tweakKey(".botao", "box-shadow")]: "0 9px 0 #123456",
				[tweakKey(".botao", "transform")]: "translateY(-5px)",
			},
		});
		expect(vars).toMatchObject({
			"--bg": "#f2a93b",
			"--r": "14px",
			"--edge": "#123456",
			"--lift": "-9px",
			"--press": "-2px",
			"--ty": "-3px",
			"--ty-on": "0px",
			"--depth": "1",
		});
	});
});
