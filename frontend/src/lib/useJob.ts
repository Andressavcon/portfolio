import { useEffect, useRef, useState } from "react";

import { addEvent, isFinal, type JobEvent } from "./jobs";
import { createJob, RateLimitError, watchJob } from "./jobStream";

export type JobPhase =
	| "idle" 
	| "sending" 
	| "running" 
	| "finished" 
	| "limited" 
	| "down"; 

export function useJob() {
	const [phase, setPhase] = useState<JobPhase>("idle");
	const [trail, setTrail] = useState<JobEvent[]>([]); 
	const stopRef = useRef<(() => void) | null>(null); 
	const mountedRef = useRef(false); 

	useEffect(() => {
		mountedRef.current = true; 
		return () => {
			mountedRef.current = false;
			stopRef.current?.(); 
		};
	}, []); 

	async function run(failOnPurpose: boolean) {
		if (phase === "sending" || phase === "running") return;
		setPhase("sending");
		setTrail([]); 

		try {
			const { id, first } = await createJob(failOnPurpose);
			if (!mountedRef.current) return;
			setTrail([first]);
			setPhase("running");
			stopRef.current = watchJob(id, {
				onEvent: (event) => {
					setTrail((current) => addEvent(current, event));
					if (isFinal(event.status)) setPhase("finished");
				},
				onLost: () => setPhase("down"),
			});
		} catch (error) {
			if (!mountedRef.current) return;
			setPhase(error instanceof RateLimitError ? "limited" : "down");
		}
	}

	return { phase, trail, run }; 
}