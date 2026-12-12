"use client";

import { useEffect, useState } from "react";

import { isFresh, probe, type ProbeResult } from "@/lib/liveProbe";

const cache = new Map<string, ProbeResult>();
const pending = new Map<string, Promise<ProbeResult>>();

function freshResult(url: string) {
	const cached = cache.get(url);
	return isFresh(cached, Date.now()) ? (cached ?? null) : null;
}

function load(url: string, force: boolean) {
	const fresh = force ? null : freshResult(url);
	if (fresh) return Promise.resolve(fresh);
	const running = pending.get(url);
	if (running) return running;
	const next = probe(url).then((result) => {
		cache.set(url, result);
		pending.delete(url);
		return result;
	});
	pending.set(url, next);
	return next;
}

export function useLiveProbe(url: string, enabled: boolean) {
	const [result, setResult] = useState<ProbeResult | null>(null);
	const [retrying, setRetrying] = useState(false);

	useEffect(() => {
		if (!enabled) return;
		let active = true;
		load(url, false).then((next) => {
			if (active) setResult(next);
		});
		return () => {
			active = false;
		};
	}, [url, enabled]);

	function retry() {
		setRetrying(true);
		setResult(null);
		load(url, true).then((next) => {
			setResult(next);
			setRetrying(false);
		});
	}

	return { result, loading: enabled && (retrying || result === null), retry };
}
