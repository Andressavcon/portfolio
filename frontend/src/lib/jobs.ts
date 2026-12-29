export type JobStatus =
	| "PENDING"
	| "PROCESSING"
	| "DONE"
	| "FAILED"
	| "RETRYING"
	| "DEAD_LETTER";

export type JobEvent = {
	status: JobStatus;
	attempt: number;
	error: string | null;
	occurredAt: string;
};

export const MAX_ATTEMPTS = 3;

export const NEXT_STATUS: Record<JobStatus, readonly JobStatus[]> = {
	PENDING: ["PROCESSING"],
	PROCESSING: ["DONE", "FAILED"],
	DONE: [],
	FAILED: ["RETRYING", "DEAD_LETTER"],
	RETRYING: ["PROCESSING"],
	DEAD_LETTER: [],
};

const STEP: Record<JobStatus, number> = {
	PENDING: 0,
	PROCESSING: 0,
	DONE: 1,
	FAILED: 1,
	RETRYING: 2,
	DEAD_LETTER: 2,
};

export function isFinal(status: JobStatus) {
	return NEXT_STATUS[status].length === 0;
}

function position(event: JobEvent) {
	return event.attempt * 3 + STEP[event.status];
}

export function addEvent(trail: JobEvent[], event: JobEvent) {
	const last = trail.at(-1);
	if (last && position(event) <= position(last)) return trail;
	return [...trail, event];
}

export function edgeKey(from: JobStatus, to: JobStatus) {
	return `${from}>${to}`;
}

export function travelledEdges(trail: JobEvent[]) {
	const edges = new Set<string>();
	trail.forEach((event, index) => {
		const previous = trail[index - 1];
		if (previous && NEXT_STATUS[previous.status].includes(event.status)) {
			edges.add(edgeKey(previous.status, event.status));
		}
	});
	return edges;
}
