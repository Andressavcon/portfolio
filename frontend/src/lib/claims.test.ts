import { describe, expect, it } from "vitest";

import {
	CLAIM_META,
	claimNumber,
	claimProgress,
	splitClaims,
	type ClaimMeta,
} from "./claims";

const claims = [
	{ slug: "c", titulo: "C", ordem: 3 },
	{ slug: "a", titulo: "A", ordem: 1 },
	{ slug: "b", titulo: "B", ordem: 2 },
	{ slug: "x", titulo: "X", ordem: 4 },
];

const meta: Record<string, ClaimMeta> = {
	a: { stack: "A", status: "available", links: { run: "/a" } },
	b: { stack: "B", status: "soon" },
	c: { stack: "C", status: "available", links: { run: "/c" } },
};

describe("splitClaims", () => {
	it("keeps the original numbers and order", () => {
		const { ready, coming } = splitClaims(claims, meta);
		expect(ready.map((entry) => [entry.claim.slug, entry.number])).toEqual([
			["a", "01"],
			["c", "03"],
		]);
		expect(coming.map((entry) => [entry.claim.slug, entry.number])).toEqual([
			["b", "02"],
			["x", "04"],
		]);
	});

	it("treats claims without metadata as under construction", () => {
		const { coming } = splitClaims(claims, meta);
		expect(coming.at(-1)?.meta).toBeUndefined();
	});

	it("splits the real list into 5 ready and 7 coming", () => {
		const real = Object.keys(CLAIM_META).map((slug, index) => ({
			slug,
			titulo: slug,
			ordem: index + 1,
		}));
		const { ready, coming } = splitClaims(real);
		expect(ready.map((entry) => entry.number)).toEqual([
			"01",
			"02",
			"09",
			"11",
			"12",
		]);
		expect(coming).toHaveLength(7);
	});
});

describe("claimNumber", () => {
	it("pads to two digits", () => {
		expect(claimNumber(0)).toBe("01");
		expect(claimNumber(11)).toBe("12");
	});
});

describe("claimProgress", () => {
	it("counts available claims over all claims", () => {
		expect(
			claimProgress({
				a: { stack: "", status: "available" },
				b: { stack: "", status: "soon" },
				c: { stack: "", status: "soon" },
				d: { stack: "", status: "available" },
			}),
		).toEqual({ live: 2, total: 4, ratio: 0.5 });
	});

	it("handles an empty list", () => {
		expect(claimProgress({})).toEqual({ live: 0, total: 0, ratio: 0 });
	});

	it("matches the real list", () => {
		expect(claimProgress(CLAIM_META)).toMatchObject({ live: 5, total: 12 });
	});
});
