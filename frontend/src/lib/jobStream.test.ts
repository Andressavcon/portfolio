import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { JobEvent, JobStatus } from "./jobs";
import { createJob, RateLimitError, watchJob } from "./jobStream";

class FakeEventSource {
	static CLOSED = 2; 
	static last: FakeEventSource;
	readyState = 1; 
	onmessage: ((message: { data: string }) => void) | null = null;
	onerror: (() => void) | null = null;

	constructor(public url: string) {
		FakeEventSource.last = this;
	}

	close() {
		this.readyState = FakeEventSource.CLOSED;
	}

	send(status: JobStatus, attempt: number) {
		const event: JobEvent = { status, attempt, error: null, occurredAt: "" };
		this.onmessage?.({ data: JSON.stringify(event) });
	}
}

function watch() {
	const seen: JobStatus[] = [];
	const onLost = vi.fn(); 
	const stop = watchJob("abc", {
		onEvent: (event) => seen.push(event.status),
		onLost,
	});
	return { seen, onLost, stop, source: FakeEventSource.last };
}

beforeEach(() => {
	vi.useFakeTimers(); 
	vi.stubGlobal("EventSource", FakeEventSource);
});

afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

describe("watchJob", () => {
	it("holds FAILED on screen before showing what comes next", () => {
		const { seen, source } = watch();
		source.send("FAILED", 1);
		source.send("RETRYING", 1);
		expect(seen).toEqual(["FAILED"]);
		vi.advanceTimersByTime(700); 
		expect(seen).toEqual(["FAILED", "RETRYING"]);
	});

	it("closes the connection on a final state", () => {
		const { seen, source, onLost } = watch();
		source.send("DONE", 1);
		expect(source.readyState).toBe(FakeEventSource.CLOSED);
		vi.advanceTimersByTime(60_000);
		expect(seen).toEqual(["DONE"]);
		expect(onLost).not.toHaveBeenCalled(); 
	});

	it("gives up after 30 seconds of silence", () => {
		const { source, onLost } = watch();
		source.send("PENDING", 0);
		vi.advanceTimersByTime(30_000);
		expect(onLost).toHaveBeenCalledTimes(1);
		expect(source.readyState).toBe(FakeEventSource.CLOSED);
	});

	it("goes quiet after stop", () => {
		const { onLost, stop } = watch();
		stop();
		vi.advanceTimersByTime(60_000);
		expect(onLost).not.toHaveBeenCalled();
	});
});

describe("createJob", () => {
	it("tells the rate limit apart from other errors", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(new Response(null, { status: 429 })),
		);
		await expect(createJob(true)).rejects.toBeInstanceOf(RateLimitError);
	});
});