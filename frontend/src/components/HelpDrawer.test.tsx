import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { HelpDrawer } from "./HelpDrawer";

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});

afterEach(() => cleanup());

function renderDrawer() {
  render(
    <HelpDrawer title="Afirmações verificadas" onSite="Tem ensaio, laudo e prova de carga.">
      <p>Cada linha do currículo vira um experimento.</p>
    </HelpDrawer>,
  );
  return document.querySelector("dialog") as HTMLDialogElement;
}

describe("HelpDrawer", () => {
  it("starts closed and has a button with an accessible name", () => {
    const dialog = renderDrawer();

    expect(dialog.open).toBe(false);
    expect(screen.getByRole("button", { name: "Ajuda: Afirmações verificadas" })).toBeTruthy();
  });

  it("opens on button click and moves focus to the title", () => {
    const dialog = renderDrawer();

    fireEvent.click(screen.getByRole("button", { name: "Ajuda: Afirmações verificadas" }));

    expect(dialog.open).toBe(true);
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Afirmações verificadas" }));
    expect(screen.getByText("NA OBRA")).toBeTruthy();
  });

  it("closes via the close button", () => {
    const dialog = renderDrawer();

    fireEvent.click(screen.getByRole("button", { name: "Ajuda: Afirmações verificadas" }));
    fireEvent.click(screen.getByRole("button", { name: "Fechar ajuda" }));

    expect(dialog.open).toBe(false);
  });
});