"use client";

import { useEffect, useState } from "react";
import { listarClaims } from "@/lib/api";

const TOTAL_PADRAO = 12;

export function ContadorAfirmacoes() {
	const [total, setTotal] = useState(TOTAL_PADRAO);

	useEffect(() => {
		listarClaims()
			.then((claims) => setTotal(claims.length))
			.catch(() => setTotal(TOTAL_PADRAO));
	}, []);

	return <>0 / {total}</>;
}
