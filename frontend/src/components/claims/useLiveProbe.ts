"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import {
	isFresh,
	PROBE_SLOW_MS,
	probe,
	type ProbeResult,
} from "@/lib/liveProbe";

const cache = new Map<string, ProbeResult>();
const pending = new Map<string, Promise<ProbeResult>>();
const started = new Map<string, number>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

function load(url: string, force: boolean) {
	if (!force && isFresh(cache.get(url), Date.now())) {
		return Promise.resolve(cache.get(url) as ProbeResult);
	}
	const running = pending.get(url);
	if (running) return running;
	started.set(url, Date.now());
	const next = probe(url).then((result) => {
		cache.set(url, result);
		pending.delete(url);
		started.delete(url);
		listeners.forEach((listener) => listener());
		return result;
	});
	pending.set(url, next);
	return next;
}

export function useLiveProbe(url: string, enabled: boolean) {
	const result = useSyncExternalStore(
		subscribe,
		() => cache.get(url) ?? null,
		() => null,
	);
	const [retrying, setRetrying] = useState(false);
	const [slowSince, setSlowSince] = useState<number | null>(null);
	const loading = enabled && (retrying || result === null);

	useEffect(() => {
		if (enabled) load(url, false);
	}, [url, enabled]);

	useEffect(() => {
		if (!loading) return;
		const since = started.get(url);
		if (since === undefined) return;
		const timer = setTimeout(
			() => setSlowSince(since),
			Math.max(0, since + PROBE_SLOW_MS - Date.now()),
		);
		return () => clearTimeout(timer);
	}, [url, loading, retrying]);

	const retry = useCallback(() => {
		setRetrying(true);
		load(url, true).finally(() => setRetrying(false));
	}, [url]);

	const slow =
		loading && slowSince !== null && slowSince === started.get(url);

	return { result, loading, slow, retry };
}
