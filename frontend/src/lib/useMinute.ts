"use client";

import { useSyncExternalStore } from "react";

function subscribe(onTick: () => void) {
	const id = window.setInterval(onTick, 30_000);
	return () => window.clearInterval(id);
}

const getMinute = () => Math.floor(Date.now() / 60_000);
const getServerMinute = () => null;

export function useMinute() {
	return useSyncExternalStore(subscribe, getMinute, getServerMinute);
}
