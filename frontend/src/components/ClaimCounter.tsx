"use client";

import { useEffect, useState } from "react";
import { fetchClaims } from "@/lib/api";

const DEFAULT_TOTAL = 12;

export function ClaimCounter() {
	const [total, setTotal] = useState(DEFAULT_TOTAL);

	useEffect(() => {
		fetchClaims()
			.then((claims) => setTotal(claims.length))
			.catch(() => setTotal(DEFAULT_TOTAL));
	}, []);

	return <>0 / {total}</>;
}
