"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import { isFresh, probe, type ProbeResult } from "@/lib/liveProbe";

const cache = new Map<string, ProbeResult>();
const pending = new Map<string, Promise<ProbeResult>>();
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
	const next = probe(url).then((result) => {
		cache.set(url, result);
		pending.delete(url);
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

	useEffect(() => {
		if (enabled) load(url, false);
	}, [url, enabled]);

	const retry = useCallback(() => {
		setRetrying(true);
		load(url, true).finally(() => setRetrying(false));
	}, [url]);

	return { result, loading: enabled && (retrying || result === null), retry };
}
