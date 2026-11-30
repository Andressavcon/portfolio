import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import pt from "@/i18n/dictionaries/pt.json";

import { ExperienceProvider } from "./ExperienceProvider";
import { ProfileGate } from "./ProfileGate";

const QUESTION = "Quem está aí?";

function renderGate() {
	return render(
		<ExperienceProvider lang="pt" dictionary={pt}>
			<ProfileGate />
		</ExperienceProvider>,
	);
}

beforeEach(() => {
	localStorage.clear();
	HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
		this.setAttribute("open", "");
	});
	HTMLDialogElement.prototype.close = vi.fn();
	Object.defineProperty(window, "matchMedia", {
		writable: true,
		value: vi.fn().mockReturnValue({
			matches: true,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		}),
	});
});

afterEach(cleanup);

describe("ProfileGate", () => {
	it("shows the question on the first visit", () => {
		renderGate();
		expect(screen.getByRole("heading", { name: QUESTION })).toBeTruthy();
	});

	it("saves the chosen profile and closes", () => {
		renderGate();
		fireEvent.click(screen.getByRole("button", { name: /sou dev/i }));
		expect(localStorage.getItem("prova.profile")).toBe("dev");
		expect(localStorage.getItem("prova.introSeen")).toBe("true");
		expect(screen.queryByRole("heading", { name: QUESTION })).toBeNull();
	});

	it("can be skipped without choosing a profile", () => {
		renderGate();
		fireEvent.click(screen.getByRole("button", { name: /pular/i }));
		expect(localStorage.getItem("prova.profile")).toBeNull();
		expect(localStorage.getItem("prova.introSeen")).toBe("true");
	});

	it("closes with the Escape key", () => {
		const { container } = renderGate();
		const dialog = container.querySelector("dialog") as HTMLDialogElement;
		fireEvent(dialog, new Event("cancel", { cancelable: true }));
		expect(localStorage.getItem("prova.introSeen")).toBe("true");
	});

	it("stays hidden for returning visitors", () => {
		localStorage.setItem("prova.introSeen", "true");
		renderGate();
		expect(screen.queryByRole("heading", { name: QUESTION })).toBeNull();
	});
});