import { cacheLife } from "next/cache";

import { fetchClaims, type Claim } from "./api";
import { FALLBACK_CLAIMS } from "./claims";

export async function getClaims(): Promise<Claim[]> {
	"use cache";
	cacheLife("hours");
	try {
		return await fetchClaims({ signal: AbortSignal.timeout(5000) });
	} catch {
		return FALLBACK_CLAIMS;
	}
}