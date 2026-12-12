const PATHS = {
	"up-right": "M4.5 11.5l7-7M6 4.5h5.5V10",
	"down-right": "M4.5 4.5l7 7M11.5 6v5.5H6",
	horizontal: "M2.5 8h11M5 5.5L2.5 8 5 10.5M11 5.5l2.5 2.5-2.5 2.5",
	vertical: "M8 2.5v11M5.5 5L8 2.5 10.5 5M5.5 11L8 13.5 10.5 11",
} as const;

export type ArrowDirection = keyof typeof PATHS;

export function Arrow({
	direction,
	className = "",
	strokeWidth = 2,
}: {
	direction: ArrowDirection;
	className?: string;
	strokeWidth?: number;
}) {
	return (
		<svg
			aria-hidden
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
			className={`inline-block size-[1em] shrink-0 align-[-0.125em] ${className}`}
		>
			<path d={PATHS[direction]} />
		</svg>
	);
}
