import { describe, expect, it } from "vitest";

import { deployAge } from "./deployAge";

const now = new Date("2026-12-13T12:00:00Z");

describe("deployAge", () => {
	it("picks the largest whole unit", () => {
		expect(deployAge("2026-12-13T10:00:00Z", now, "pt-BR")).toBe("há 2 horas");
		expect(deployAge("2026-12-13T11:55:00Z", now, "en")).toBe("5 minutes ago");
		expect(deployAge("2026-12-10T12:00:00Z", now, "es")).toBe("hace 3 días");
	});

	it("uses natural words for the nearest units", () => {
		expect(deployAge("2026-12-12T12:00:00Z", now, "pt-BR")).toBe("ontem");
		expect(deployAge("2026-12-13T12:00:00Z", now, "en")).toBe("now");
	});

	it("treats a build in the future as now", () => {
		expect(deployAge("2026-12-13T12:05:00Z", now, "en")).toBe("now");
	});

	it("returns null without a valid build time", () => {
		expect(deployAge(undefined, now, "en")).toBeNull();
		expect(deployAge("not a date", now, "en")).toBeNull();
	});
});
