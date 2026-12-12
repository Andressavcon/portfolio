import { describe, expect, it, vi } from "vitest";

import { endpointPath, isFresh, previewJson, probe } from "./liveProbe";

const URL_ = "https://api.example.com/api/claims";

function ticks(...values: number[]) {
	let index = 0;
	return () => values[Math.min(index++, values.length - 1)];
}

describe("previewJson", () => {
	it("formats and keeps only the first lines", () => {
		const { lines, more } = previewJson([{ slug: "a" }, { slug: "b" }], 3);
		expect(lines).toEqual(["[", "  {", '    "slug": "a"']);
		expect(more).toBe(5);
	});

	it("reports nothing more when it fits", () => {
		expect(previewJson({ ok: true }, 10)).toEqual({
			lines: ["{", '  "ok": true', "}"],
			more: 0,
		});
	});
});

describe("endpointPath", () => {
	it("shows only the path", () => {
		expect(endpointPath(URL_)).toBe("/api/claims");
		expect(endpointPath("not a url")).toBe("not a url");
	});
});

describe("isFresh", () => {
	it("reuses a result younger than 30s", () => {
		expect(isFresh({ at: 1000 }, 30_999)).toBe(true);
		expect(isFresh({ at: 1000 }, 31_000)).toBe(false);
		expect(isFresh(null, 0)).toBe(false);
	});
});

describe("probe", () => {
	it("measures the time and previews the real response", async () => {
		const fetcher = vi.fn(async () =>
			Response.json([{ slug: "api-rest" }], { status: 200 }),
		);
		const result = await probe(URL_, {
			fetcher,
			timer: ticks(100, 243.4),
			clock: () => 5,
			maxLines: 2,
		});
		expect(result).toEqual({
			kind: "ok",
			status: 200,
			ms: 143,
			lines: ["[", "  {"],
			more: 3,
			at: 5,
		});
		expect(fetcher).toHaveBeenCalledWith(
			URL_,
			expect.objectContaining({ signal: expect.any(AbortSignal) }),
		);
	});

	it("keeps the real status of an HTTP error", async () => {
		const result = await probe(URL_, {
			fetcher: async () => new Response("slow down", { status: 429 }),
			timer: ticks(0, 12),
			clock: () => 1,
		});
		expect(result).toEqual({ kind: "http", status: 429, ms: 12, at: 1 });
	});

	it("reports the API as down when the network fails", async () => {
		const result = await probe(URL_, {
			fetcher: async () => {
				throw new TypeError("Failed to fetch");
			},
			clock: () => 2,
		});
		expect(result).toEqual({ kind: "down", at: 2 });
	});

	it("gives up after the timeout", async () => {
		vi.useFakeTimers();
		const fetcher = (_url: RequestInfo | URL, init?: RequestInit) =>
			new Promise<Response>((_resolve, reject) => {
				init?.signal?.addEventListener("abort", () =>
					reject(new DOMException("aborted", "AbortError")),
				);
			});
		const pending = probe(URL_, { fetcher, timeout: 5000, clock: () => 3 });
		await vi.advanceTimersByTimeAsync(5000);
		await expect(pending).resolves.toEqual({ kind: "down", at: 3 });
		vi.useRealTimers();
	});

	it("does not accept an invalid JSON body as live", async () => {
		const result = await probe(URL_, {
			fetcher: async () => new Response("<html>", { status: 200 }),
			clock: () => 4,
		});
		expect(result).toEqual({ kind: "down", at: 4 });
	});
});
