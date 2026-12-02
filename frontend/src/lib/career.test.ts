import { describe, expect, it } from "vitest";

import { fullYearsSince } from "./career";

describe("fullYearsSince", () => {
	it("counts only completed years", () => {
		expect(fullYearsSince("2024-11-01", new Date(2026, 11, 1))).toBe(2);
	});

	it("does not round up before the anniversary", () => {
		expect(fullYearsSince("2024-11-01", new Date(2026, 9, 31))).toBe(1);
	});

	it("adds a year on the anniversary day", () => {
		expect(fullYearsSince("2024-11-01", new Date(2027, 10, 1))).toBe(3);
	});

	it("never returns a negative value", () => {
		expect(fullYearsSince("2024-11-01", new Date(2024, 0, 1))).toBe(0);
	});
});