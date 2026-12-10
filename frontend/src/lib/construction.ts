export type StageStatus = "done" | "doing" | "todo";

export type Stage = {
	id: string;
	hours: number;
	status: StageStatus;
	due?: string;
};

export const CONSTRUCTION = {
	startedAt: "2026-11-26",
	finishMonth: "2027-04",
	stages: [
		{ id: "foundation", hours: 18, status: "done" },
		{ id: "summary", hours: 9, status: "doing" },
		{ id: "xrayFront", hours: 6, status: "todo" },
		{ id: "xrayBack", hours: 8, status: "todo" },
		{ id: "queue", hours: 15, status: "todo", due: "2027-01-17" },
		{ id: "versioningRbac", hours: 10, status: "todo" },
		{ id: "launch", hours: 4, status: "todo", due: "2027-01-31" },
		{ id: "ai", hours: 12, status: "todo" },
		{ id: "reportsSchedule", hours: 12, status: "todo" },
		{ id: "keycloakAdmin", hours: 12, status: "todo" },
		{ id: "observability", hours: 8, status: "todo" },
		{ id: "polish", hours: 16, status: "todo" },
	] satisfies Stage[],
};

export function sumHours(stages: Stage[]) {
	const total = stages.reduce((sum, stage) => sum + stage.hours, 0);
	const sumBy = (status: StageStatus) =>
		stages
			.filter((stage) => stage.status === status)
			.reduce((sum, stage) => sum + stage.hours, 0);
	return { total, done: sumBy("done"), doing: sumBy("doing") };
}

export function nextDelivery(stages: Stage[]) {
	return stages.find(
		(stage) => stage.status !== "done" && stage.due !== undefined,
	);
}

export function timeUntil(due: string, now: Date) {
	const end = new Date(`${due}T23:59:59`);
	const ms = Math.max(0, end.getTime() - now.getTime());
	const hourMs = 60 * 60 * 1000;
	return {
		days: Math.floor(ms / (24 * hourMs)),
		hours: Math.floor((ms % (24 * hourMs)) / hourMs),
	};
}
