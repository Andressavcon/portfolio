export const PROBE_TIMEOUT_MS = 10_000;
export const PROBE_SLOW_MS = 1500;
export const PROBE_TTL_MS = 30_000;

export type ProbeResult =
	| {
			kind: "ok";
			status: number;
			ms: number;
			lines: string[];
			more: number;
			at: number;
	  }
	| { kind: "http"; status: number; ms: number; at: number }
	| { kind: "down"; at: number };

type ProbeOptions = {
	fetcher?: typeof fetch;
	timer?: () => number;
	clock?: () => number;
	timeout?: number;
	maxLines?: number;
};

export function endpointPath(url: string) {
	try {
		return new URL(url).pathname;
	} catch {
		return url;
	}
}

export function previewJson(value: unknown, maxLines = 8) {
	const all = JSON.stringify(value, null, 2).split("\n");
	return {
		lines: all.slice(0, maxLines),
		more: Math.max(0, all.length - maxLines),
	};
}

export function isFresh(
	result: { at: number } | null | undefined,
	now: number,
	ttl = PROBE_TTL_MS,
) {
	return result !== null && result !== undefined && now - result.at < ttl;
}

export async function probe(
	url: string,
	{
		fetcher = fetch,
		timer = () => performance.now(),
		clock = Date.now,
		timeout = PROBE_TIMEOUT_MS,
		maxLines = 8,
	}: ProbeOptions = {},
): Promise<ProbeResult> {
	const controller = new AbortController();
	const abort = setTimeout(() => controller.abort(), timeout);
	const start = timer();
	try {
		const response = await fetcher(url, {
			signal: controller.signal,
			cache: "no-store",
			headers: { Accept: "application/json" },
		});
		if (!response.ok) {
			return {
				kind: "http",
				status: response.status,
				ms: Math.round(timer() - start),
				at: clock(),
			};
		}
		const body: unknown = await response.json();
		const ms = Math.round(timer() - start);
		return {
			kind: "ok",
			status: response.status,
			ms,
			...previewJson(body, maxLines),
			at: clock(),
		};
	} catch {
		return { kind: "down", at: clock() };
	} finally {
		clearTimeout(abort);
	}
}
