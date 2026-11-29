import { useEffect, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*";

export function useScrambleText(text: string, delay = 0): string {
	const [output, setOutput] = useState(text);

	useEffect(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		let frame = 0;
		let interval: number | undefined;

		const timeout = window.setTimeout(() => {
			interval = window.setInterval(() => {
				frame += 1;
				const next = text
					.split("")
					.map((char, index) => {
						if (char === " " || frame > index * 2 + 6) return char;
						return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
					})
					.join("");
				setOutput(next);
				if (frame > text.length * 2 + 6) window.clearInterval(interval);
			}, 45);
		}, delay);

		return () => {
			window.clearTimeout(timeout);
			window.clearInterval(interval);
		};
	}, [text, delay]);

	return output;
}