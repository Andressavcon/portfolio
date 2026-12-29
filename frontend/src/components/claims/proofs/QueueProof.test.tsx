import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ExperienceProvider } from "@/components/experience/ExperienceProvider";
import pt from "@/i18n/dictionaries/pt.json";
import type { JobEvent, JobStatus } from "@/lib/jobs";
import { useJob, type JobPhase } from "@/lib/useJob";

import { QueueProof } from "./QueueProof";

vi.mock("@/lib/useJob", () => ({ useJob: vi.fn() }));

const run = vi.fn();

function event(status: JobStatus, attempt: number): JobEvent {
	return { status, attempt, error: null, occurredAt: "" };
}

function renderProof(phase: JobPhase, trail: JobEvent[] = []) {
	vi.mocked(useJob).mockReturnValue({ phase, trail, run });
	return render(
		<ExperienceProvider lang="pt" dictionary={pt}>
			<QueueProof slug="fila-estados" />
		</ExperienceProvider>,
	);
}

function locked() {
	return screen
		.getAllByRole("button")
		.map((button) => button.getAttribute("aria-disabled"));
}

beforeEach(() => {
	localStorage.clear();
	vi.resetAllMocks();
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

describe("QueueProof", () => {
	it("sends a normal job or one that fails on purpose", () => {
		renderProof("idle");
		fireEvent.click(screen.getByRole("button", { name: pt.queue.send }));
		expect(run).toHaveBeenLastCalledWith(false);
		fireEvent.click(screen.getByRole("button", { name: pt.queue.fail }));
		expect(run).toHaveBeenLastCalledWith(true);
	});

	it("locks the buttons and explains the state while a job runs", () => {
		renderProof("running", [event("PENDING", 0), event("PROCESSING", 1)]);
		expect(locked()).toEqual(["true", "true"]);
		expect(screen.getByText("tentativa 1/3")).toBeTruthy();
		expect(screen.getByRole("status").textContent).toBe(
			pt.queue.hint.PROCESSING,
		);
	});

	it.each(["limited", "down"] as const)(
		"explains the problem and frees the buttons when %s",
		(phase) => {
			renderProof(phase);
			expect(screen.getByRole("status").textContent).toBe(pt.queue[phase]);
			expect(locked()).toEqual(["false", "false"]);
		},
	);

	it("counts down while the job waits to try again", () => {
		vi.useFakeTimers();
		renderProof("running", [event("RETRYING", 1)]);
		expect(screen.getByText("volta em 4 s")).toBeTruthy();
		act(() => vi.advanceTimersByTime(1000));
		expect(screen.getByText("volta em 3 s")).toBeTruthy();
	});

	it("stamps the claim only when the job reaches the end", () => {
		const { unmount } = renderProof("running", [event("PROCESSING", 1)]);
		expect(localStorage.getItem("prova.verified")).toBeNull();
		unmount();

		renderProof("finished", [event("DEAD_LETTER", 3)]);
		expect(localStorage.getItem("prova.verified")).toContain("fila-estados");
	});
});
