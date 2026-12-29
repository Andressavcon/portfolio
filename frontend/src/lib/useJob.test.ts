import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { JobEvent, JobStatus } from "./jobs";
import { createJob, RateLimitError, watchJob } from "./jobStream";
import { useJob } from "./useJob";

vi.mock("./jobStream", async (importOriginal) => ({
	...(await importOriginal<typeof import("./jobStream")>()),
	createJob: vi.fn(), 
	watchJob: vi.fn(), 
}));

const stop = vi.fn();

function event(status: JobStatus, attempt: number): JobEvent {
	return { status, attempt, error: null, occurredAt: "" };
}

function handlers() {
	return vi.mocked(watchJob).mock.calls[0][1];
}

beforeEach(() => {
	vi.resetAllMocks();
	vi.mocked(createJob).mockResolvedValue({
		id: "abc",
		first: event("PENDING", 0),
	});
	vi.mocked(watchJob).mockReturnValue(stop);
});

afterEach(cleanup);

describe("useJob", () => {
	it("follows a job from the queue to the end", async () => {
		const { result } = renderHook(() => useJob());
		expect(result.current.phase).toBe("idle");

		await act(() => result.current.run(false)); 
		expect(result.current.phase).toBe("running");

		act(() => handlers().onEvent(event("PROCESSING", 1)));
		act(() => handlers().onEvent(event("DONE", 1)));
		expect(result.current.phase).toBe("finished");
		expect(result.current.trail.map((item) => item.status)).toEqual([
			"PENDING",
			"PROCESSING",
			"DONE",
		]);
	});

	it("ignores a second click while a job is running", async () => {
		const { result } = renderHook(() => useJob());
		await act(() => result.current.run(false));
		await act(() => result.current.run(true)); 
		expect(createJob).toHaveBeenCalledTimes(1); 
	});

	it("tells the rate limit apart from an API that is down", async () => {
		const { result } = renderHook(() => useJob());

		vi.mocked(createJob).mockRejectedValueOnce(new RateLimitError());
		await act(() => result.current.run(false));
		expect(result.current.phase).toBe("limited");

		vi.mocked(createJob).mockRejectedValueOnce(new Error("boom"));
		await act(() => result.current.run(false));
		expect(result.current.phase).toBe("down");
	});

	it("stops listening when the visitor leaves", async () => {
		const { result, unmount } = renderHook(() => useJob());
		await act(() => result.current.run(false));
		expect(stop).not.toHaveBeenCalled(); 
		unmount(); 
		expect(stop).toHaveBeenCalledTimes(1); 
	});

	it("never starts listening if the visitor leaves before the API answers", async () => {
		const { result, unmount } = renderHook(() => useJob());
		await act(async () => {
			const sending = result.current.run(false); 
			unmount();
			await sending;
		});
		expect(createJob).toHaveBeenCalledTimes(1);
		expect(watchJob).not.toHaveBeenCalled(); 
	});
});