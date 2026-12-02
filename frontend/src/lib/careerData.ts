import { cacheLife } from "next/cache";

import { CAREER, fullYearsSince } from "./career";

export async function getYearsOfExperience(): Promise<number> {
	"use cache";
	cacheLife("days");
	return fullYearsSince(CAREER.startDate, new Date());
}
