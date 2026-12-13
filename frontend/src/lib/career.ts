type Career = {
	startDate: string;
	company: string | null;
};

export const RESUME_PATH = "/curriculo-andressa-vargas-conrado.pdf";

export const CAREER: Career = {
	startDate: "2024-11-01",
	company: "WEG",
};

export function fullYearsSince(start: string, now: Date): number {
	const begin = new Date(`${start}T00:00:00`);
	const anniversaryPassed =
		now.getMonth() > begin.getMonth() ||
		(now.getMonth() === begin.getMonth() && now.getDate() >= begin.getDate());
	const years =
		now.getFullYear() - begin.getFullYear() - (anniversaryPassed ? 0 : 1);
	return Math.max(0, years);
}
