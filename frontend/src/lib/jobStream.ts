import { API_URL } from "./api";
import { isFinal, type JobEvent, type JobStatus } from "./jobs";

const POST_TIMEOUT_MS = 10_000;
const SILENCE_LIMIT_MS = 30_000;
const FAILED_HOLD_MS = 700;

type JobResponse = {
	id: string;
	status: JobStatus;
	attempts: number;
	lastError: string | null;
	createdAt: string;
};

export class RateLimitError extends Error {}

export async function createJob(failOnPurpose: boolean) {
	const response = await fetch(
		`${API_URL}/api/jobs?failOnPurpose=${failOnPurpose}`,
		{ method: "POST", signal: AbortSignal.timeout(POST_TIMEOUT_MS) },
	);
	if (response.status === 429) throw new RateLimitError();
	if (!response.ok) throw new Error(`Error ${response.status} creating job`);

	const job: JobResponse = await response.json();
	const first: JobEvent = {
		status: job.status,
		attempt: job.attempts,
		error: job.lastError,
		occurredAt: job.createdAt,
	};
	return { id: job.id, first };
}

type JobHandlers = {
	onEvent: (event: JobEvent) => void;
	onLost: () => void;
};

export function watchJob(id: string, { onEvent, onLost }: JobHandlers) {
	const source = new EventSource(`${API_URL}/api/jobs/${id}/stream`);
	const queue: JobEvent[] = [];
	let hold: ReturnType<typeof setTimeout> | undefined;
	let silence = setTimeout(lose, SILENCE_LIMIT_MS);

	function stop() {
		source.close();
		clearTimeout(hold);
		clearTimeout(silence);
	}

	function lose() {
		stop();
		onLost();
	}

	function flush() {
		while (!hold && queue.length > 0) {
			const event = queue.shift()!;
			onEvent(event);
			if (event.status === "FAILED") {
				hold = setTimeout(() => {
					hold = undefined;
					flush();
				}, FAILED_HOLD_MS);
			}
		}
	}

	source.onmessage = (message) => {
		const event: JobEvent = JSON.parse(message.data);
		clearTimeout(silence);
		if (isFinal(event.status)) source.close();
		else silence = setTimeout(lose, SILENCE_LIMIT_MS);
		queue.push(event);
		flush();
	};

	source.onerror = () => {
		if (source.readyState === EventSource.CLOSED) lose();
	};

	return stop;
}
