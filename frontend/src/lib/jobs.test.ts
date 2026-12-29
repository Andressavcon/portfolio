import { describe, expect, it } from "vitest";

import {
	addEvent,
	isFinal,
	travelledEdges,
	type JobEvent,
	type JobStatus,
} from "./jobs";

const SAME_TIME = "2026-12-29T14:25:05.123Z";

function event(status: JobStatus, attempt: number): JobEvent {
	return { status, attempt, error: null, occurredAt: SAME_TIME };
}

const FAILING_JOB = [
	event("PENDING", 0),
	event("PROCESSING", 1),
	event("FAILED", 1),
	event("RETRYING", 1),
	event("PROCESSING", 2),
	event("FAILED", 2),
	event("RETRYING", 2),
	event("PROCESSING", 3),
	event("FAILED", 3),
	event("DEAD_LETTER", 3),
];

describe("isFinal", () => {
	it("is true only for DONE and DEAD_LETTER", () => {
		expect(isFinal("DONE")).toBe(true);
		expect(isFinal("DEAD_LETTER")).toBe(true);
		expect(isFinal("FAILED")).toBe(false);
	});
});

describe("addEvent", () => {
	it("keeps all ten states even when they share the same time", () => {
		const trail = FAILING_JOB.reduce(addEvent, [] as JobEvent[]);
		expect(trail).toEqual(FAILING_JOB);
	});

	it("ignores repeated and older events", () => {
		const trail = [event("PENDING", 0), event("PROCESSING", 1)];
		expect(addEvent(trail, event("PROCESSING", 1))).toBe(trail);
		expect(addEvent(trail, event("PENDING", 0))).toBe(trail);
	});
});

describe("travelledEdges", () => {
	it("lists each path of a failing job once", () => {
		expect([...travelledEdges(FAILING_JOB)]).toEqual([
			"PENDING>PROCESSING",
			"PROCESSING>FAILED",
			"FAILED>RETRYING",
			"RETRYING>PROCESSING",
			"FAILED>DEAD_LETTER",
		]);
	});

	it("does not draw a path that skips a state", () => {
		const trail = [event("PENDING", 0), event("FAILED", 1)];
		expect(travelledEdges(trail).size).toBe(0);
	});
});