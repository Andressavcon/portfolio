"use client";

import { useExperience } from "@/components/experience/ExperienceProvider";

type ClaimCounterProps = {
	total: number;
};

export function ClaimCounter({ total }: ClaimCounterProps) {
	const { verified } = useExperience();
	const count = Math.min(verified.length, total);

	return (
		<span className="whitespace-nowrap tabular-nums">
			<span
				key={count}
				className={`inline-block transition duration-500 starting:scale-150 starting:text-brand-amber-light motion-reduce:transition-none ${
					count > 0 ? "text-brand-amber" : ""
				}`}
			>
				{count}
			</span>
			{` / ${total}`}
		</span>
	);
}
