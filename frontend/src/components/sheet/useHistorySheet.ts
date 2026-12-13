"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useHistorySheet<T>(media?: string) {
	const [value, setValue] = useState<T | null>(null);
	const pushedRef = useRef(false);

	const close = useCallback(() => {
		if (pushedRef.current) window.history.back();
		else setValue(null);
	}, []);

	useEffect(() => {
		if (value === null) return;
		const query = media ? window.matchMedia(media) : null;

		function onPop() {
			if (!pushedRef.current) return;
			pushedRef.current = false;
			setValue(null);
		}

		function onChange() {
			if (query && !query.matches) close();
		}

		window.addEventListener("popstate", onPop);
		query?.addEventListener("change", onChange);
		return () => {
			window.removeEventListener("popstate", onPop);
			query?.removeEventListener("change", onChange);
		};
	}, [value, media, close]);

	function open(next: T) {
		window.history.pushState(null, "");
		pushedRef.current = true;
		setValue(next);
	}

	function leave() {
		pushedRef.current = false;
		setValue(null);
	}

	return { value, open, close, leave };
}
