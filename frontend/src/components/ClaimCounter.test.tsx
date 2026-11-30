import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ExperienceProvider } from "@/components/experience/ExperienceProvider";
import pt from "@/i18n/dictionaries/pt.json";

import { ClaimCounter } from "./ClaimCounter";

function renderCounter(total = 12) {
	return render(
		<ExperienceProvider lang="pt" dictionary={pt}>
			<ClaimCounter total={total} />
		</ExperienceProvider>,
	);
}

beforeEach(() => {
	localStorage.clear();
});

afterEach(cleanup);

describe("ClaimCounter", () => {
	it("starts with no verified claims", () => {
		const { container } = renderCounter();
		expect(container.textContent).toBe("0 / 12");
	});

	it("counts the claims verified in this browser", () => {
		localStorage.setItem(
			"prova.verified",
			JSON.stringify(["api-rest", "testes"]),
		);
		const { container } = renderCounter();
		expect(container.textContent).toBe("2 / 12");
	});

	it("ignores corrupted storage", () => {
		localStorage.setItem("prova.verified", "{oops");
		const { container } = renderCounter();
		expect(container.textContent).toBe("0 / 12");
	});
});
