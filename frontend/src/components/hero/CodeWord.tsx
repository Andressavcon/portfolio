"use client";

import { useEffect, useRef, type CSSProperties } from "react";

const CODE_LINES = [
	'@GetMapping("/api/claims")',
	"public List<ClaimDto> list() {",
	"  return service.findAll();",
	"}",
	"",
	"@Test",
	"void returnsVerifiedClaims() {",
	'  mvc.perform(get("/api/claims"))',
	"     .andExpect(status().isOk());",
	"}",
	"",
	"export function XRayPlayground() {",
	"  const [state, setState] = useState(initial);",
	"  return <Stage css={cssLines(state)} />;",
	"}",
	"",
	"FROM eclipse-temurin:21-jre",
	'ENTRYPOINT ["java","-jar","/app/app.jar"]',
	"",
	"- run: npm run lint && npx tsc --noEmit",
	"- run: npm test",
	"- run: ./mvnw verify",
	"",
	"V3__replace_rules_with_reports.sql",
];

const TILE_WIDTH = 520;
const TILE_HEIGHT = TILE_WIDTH * 2;
const LINE_HEIGHT = 26;

function drawCodeTile(fontFamily: string): string | null {
	const canvas = document.createElement("canvas");
	canvas.width = TILE_WIDTH;
	canvas.height = TILE_HEIGHT;
	const ctx = canvas.getContext("2d");
	if (!ctx) return null;

	ctx.fillStyle = "#f2a93b";
	ctx.fillRect(0, 0, TILE_WIDTH, TILE_HEIGHT);
	ctx.font = `600 17px ${fontFamily}, monospace`;

	let y = 22;
	while (y < TILE_HEIGHT) {
		for (const line of CODE_LINES) {
			const strong = line.startsWith("@") || line.startsWith("-");
			ctx.fillStyle = strong ? "rgb(14 14 16 / 0.95)" : "rgb(14 14 16 / 0.72)";
			ctx.fillText(line, 10, y);
			y += LINE_HEIGHT;
			if (y > TILE_HEIGHT) break;
		}
	}
	return canvas.toDataURL();
}

type CodeWordProps = {
	text: string;
};

export function CodeWord({ text }: CodeWordProps) {
	const wordRef = useRef<HTMLSpanElement>(null);
	const letters = [...text];

	useEffect(() => {
		let cancelled = false;
		const fontsReady = document.fonts?.ready ?? Promise.resolve();

		fontsReady.then(() => {
			const word = wordRef.current;
			if (cancelled || !word) return;
			const fontFamily =
				getComputedStyle(word).getPropertyValue("--font-geist-mono");
			const tile = drawCodeTile(fontFamily || "monospace");
			if (!tile) return;
			word.style.setProperty("--code", `url(${tile})`);
			word.dataset.code = "on";
		});

		return () => {
			cancelled = true;
		};
	}, []);

	return (
		<span
			ref={wordRef}
			className="code-word"
			style={{ "--letters": letters.length } as CSSProperties}
		>
			<span className="sr-only">{text}</span>
			{letters.map((letter, index) => (
				<span key={index} aria-hidden className="code-word-cell">
					<span
						className="code-word-letter"
						style={{ animationDelay: `${0.35 + index * 0.07}s` }}
					>
						{letter}
					</span>
				</span>
			))}
		</span>
	);
}