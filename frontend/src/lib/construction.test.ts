import { describe, expect, it } from "vitest";

import { nextDelivery, sumHours, timeUntil, type Stage } from "./construction";

const stages: Stage[] = [
	{ id: "a", hours: 10, status: "done", due: "2027-01-01" },
	{ id: "b", hours: 5, status: "doing" },
	{ id: "c", hours: 15, status: "todo", due: "2027-02-01" },
];

describe("sumHours", () => {
	it("splits the hours by status", () => {
		expect(sumHours(stages)).toEqual({ total: 30, done: 10, doing: 5 });
	});
});

describe("nextDelivery", () => {
	it("skips finished stages and stages without a date", () => {
		expect(nextDelivery(stages)?.id).toBe("c");
	});

	it("returns nothing when every dated stage is done", () => {
		expect(nextDelivery([stages[0], stages[1]])).toBeUndefined();
	});
});

describe("timeUntil", () => {
	it("counts days and hours until the end of the due date", () => {
		expect(timeUntil("2027-01-03", new Date(2027, 0, 1, 23, 59, 59))).toEqual({ days: 2, hours: 0 });
	});

	it("never goes below zero", () => {
		expect(timeUntil("2027-01-01", new Date(2027, 5, 1))).toEqual({ days: 0, hours: 0 });
	});
});