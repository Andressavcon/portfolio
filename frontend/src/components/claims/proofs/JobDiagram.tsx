"use client";

import { useTranslation } from "react-i18next";

import {
	edgeKey,
	NEXT_STATUS,
	travelledEdges,
	type JobEvent,
	type JobStatus,
} from "@/lib/jobs";

type Point = { x: number; y: number };
type Layout = {
	width: number;
	height: number;
	boxWidth: number;
	nodes: Record<JobStatus, Point>;
};

const BOX_HEIGHT = 38;
const GAP = 7;
const ENTRY_OFFSET = 28;

const WIDE: Layout = {
	width: 560,
	height: 170,
	boxWidth: 116,
	nodes: {
		PENDING: { x: 64, y: 28 },
		PROCESSING: { x: 280, y: 28 },
		DONE: { x: 496, y: 28 },
		RETRYING: { x: 64, y: 138 },
		FAILED: { x: 280, y: 138 },
		DEAD_LETTER: { x: 496, y: 138 },
	},
};

const NARROW: Layout = {
	width: 300,
	height: 316,
	boxWidth: 116,
	nodes: {
		PENDING: { x: 64, y: 26 },
		PROCESSING: { x: 64, y: 114 },
		DONE: { x: 236, y: 114 },
		RETRYING: { x: 236, y: 202 },
		FAILED: { x: 64, y: 202 },
		DEAD_LETTER: { x: 64, y: 290 },
	},
};

const COLOR: Record<JobStatus, string> = {
	PENDING: "var(--color-brand-ivory)",
	PROCESSING: "var(--color-brand-cyan)",
	DONE: "var(--color-brand-lime)",
	FAILED: "var(--color-brand-alert)",
	RETRYING: "var(--color-brand-amber)",
	DEAD_LETTER: "var(--color-brand-alert)",
};

const IDLE = "#4a4a52";
const VISITED = "var(--color-brand-mist)";

const STATUSES = Object.keys(NEXT_STATUS) as JobStatus[];
const EDGES = STATUSES.flatMap((from) =>
	NEXT_STATUS[from].map((to) => ({ from, to })),
);

function route(from: Point, to: Point, boxWidth: number): Point[] {
	const side = Math.sign(to.x - from.x);
	const down = Math.sign(to.y - from.y);
	const halfWidth = boxWidth / 2 + GAP;
	const halfHeight = BOX_HEIGHT / 2 + GAP;

	if (down === 0) {
		return [
			{ x: from.x + side * halfWidth, y: from.y },
			{ x: to.x - side * halfWidth, y: to.y },
		];
	}

	const start = { x: from.x, y: from.y + down * halfHeight };
	const end = {
		x: to.x - side * ENTRY_OFFSET,
		y: to.y - down * halfHeight,
	};
	if (side === 0) return [start, end];

	const middle = (from.y + to.y) / 2;
	return [start, { x: start.x, y: middle }, { x: end.x, y: middle }, end];
}

type DrawingProps = {
	layout: Layout;
	trail: JobEvent[];
	className: string;
};

function Drawing({ layout, trail, className }: DrawingProps) {
	const { t } = useTranslation();
	const { nodes, boxWidth } = layout;
	const current = trail.at(-1)?.status;
	const previous = trail.at(-2)?.status;
	const visited = new Set(trail.map((event) => event.status));
	const travelled = travelledEdges(trail);

	return (
		<svg
			aria-hidden
			viewBox={`0 0 ${layout.width} ${layout.height}`}
			className={className}
		>
			{EDGES.map(({ from, to }) => {
				const points = route(nodes[from], nodes[to], boxWidth);
				const end = points[points.length - 1];
				const before = points[points.length - 2];
				const angle =
					(Math.atan2(end.y - before.y, end.x - before.x) * 180) / Math.PI;
				const active = from === previous && to === current;
				const seen = travelled.has(edgeKey(from, to));
				const stroke = active ? COLOR[to] : seen ? VISITED : IDLE;
				return (
					<g
						key={edgeKey(from, to)}
						fill="none"
						stroke={stroke}
						strokeWidth={active ? 2 : 1}
					>
						<polyline
							points={points.map(({ x, y }) => `${x},${y}`).join(" ")}
						/>
						<path
							d="M-6 -4 L0 0 L-6 4"
							transform={`translate(${end.x} ${end.y}) rotate(${angle})`}
						/>
					</g>
				);
			})}

			{STATUSES.map((status) => {
				const { x, y } = nodes[status];
				const active = status === current;
				const seen = visited.has(status);
				return (
					<g key={status}>
						<rect
							x={x - boxWidth / 2}
							y={y - BOX_HEIGHT / 2}
							width={boxWidth}
							height={BOX_HEIGHT}
							rx={4}
							fill={active ? COLOR[status] : "transparent"}
							stroke={active ? COLOR[status] : seen ? VISITED : IDLE}
						/>
						{active && status === "PROCESSING" && (
							<rect
								x={x - boxWidth / 2 - 4}
								y={y - BOX_HEIGHT / 2 - 4}
								width={boxWidth + 8}
								height={BOX_HEIGHT + 8}
								rx={7}
								fill="none"
								stroke={COLOR[status]}
								className="motion-safe:animate-pulse"
							/>
						)}
						<text
							x={x}
							y={y + 4}
							textAnchor="middle"
							className="font-mono text-[11px]"
							fill={
								active
									? "var(--color-brand-charcoal)"
									: seen
										? "var(--color-brand-ivory)"
										: "var(--color-brand-mist)"
							}
						>
							{t(`queue.status.${status}`)}
						</text>
					</g>
				);
			})}
		</svg>
	);
}

export function JobDiagram({ trail }: { trail: JobEvent[] }) {
	return (
		<div className="@container">
			<Drawing
				layout={WIDE}
				trail={trail}
				className="hidden w-full @min-[30rem]:block"
			/>
			<Drawing
				layout={NARROW}
				trail={trail}
				className="mx-auto block w-full max-w-80 @min-[30rem]:hidden"
			/>
		</div>
	);
}
