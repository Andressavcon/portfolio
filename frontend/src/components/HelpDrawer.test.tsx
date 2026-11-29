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

function renderizar() {
  render(
    <HelpDrawer titulo="Afirmações verificadas" obra="Tem ensaio, laudo e prova de carga.">
      <p>Cada linha do currículo vira um experimento.</p>
    </HelpDrawer>,
  );
  return document.querySelector("dialog") as HTMLDialogElement;
}

describe("HelpDrawer", () => {
  it("começa fechada e tem um botão com nome acessível", () => {
    const dialog = renderizar();

    expect(dialog.open).toBe(false);
    expect(screen.getByRole("button", { name: "Ajuda: Afirmações verificadas" })).toBeTruthy();
  });

  it("abre ao clicar no botão e leva o foco para o título", () => {
    const dialog = renderizar();

    fireEvent.click(screen.getByRole("button", { name: "Ajuda: Afirmações verificadas" }));

    expect(dialog.open).toBe(true);
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Afirmações verificadas" }));
    expect(screen.getByText("NA OBRA")).toBeTruthy();
  });

  it("fecha pelo botão de fechar", () => {
    const dialog = renderizar();

    fireEvent.click(screen.getByRole("button", { name: "Ajuda: Afirmações verificadas" }));
    fireEvent.click(screen.getByRole("button", { name: "Fechar ajuda" }));

    expect(dialog.open).toBe(false);
  });
});