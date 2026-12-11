import { describe, expect, it } from "vitest";

import { shouldSkipIntro } from "./intro";

describe("shouldSkipIntro", () => {
	it("skips the intro on the summary page in any language", () => {
		expect(shouldSkipIntro("/pt/resumo")).toBe(true);
		expect(shouldSkipIntro("/en/resumo/")).toBe(true);
		expect(shouldSkipIntro("/es/raio-x")).toBe(true);
	});

	it("keeps the intro on the home page", () => {
		expect(shouldSkipIntro("/pt")).toBe(false);
	});

	it("does not match similar paths", () => {
		expect(shouldSkipIntro("/pt/resumo-antigo")).toBe(false);
	});

	it("handles a missing pathname", () => {
		expect(shouldSkipIntro(null)).toBe(false);
	});
});