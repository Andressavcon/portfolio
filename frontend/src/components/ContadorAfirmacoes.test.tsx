import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContadorAfirmacoes } from "./ContadorAfirmacoes";
import { listarClaims } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  listarClaims: vi.fn(),
}));

const listarClaimsMock = vi.mocked(listarClaims);

describe("ContadorAfirmacoes", () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it("mostra o total de afirmações vindo da API", async () => {
    listarClaimsMock.mockResolvedValue([
      { slug: "api-rest", titulo: "APIs REST", ordem: 1 },
      { slug: "testes", titulo: "Testes", ordem: 2 },
    ]);

    render(<ContadorAfirmacoes />);

    expect(await screen.findByText("0 / 2")).toBeTruthy();
  });

  it("mostra o total padrão quando a API falha", async () => {
    listarClaimsMock.mockRejectedValue(new Error("API fora do ar"));

    render(<ContadorAfirmacoes />);

    expect(await screen.findByText("0 / 12")).toBeTruthy();
    expect(listarClaimsMock).toHaveBeenCalledOnce();
  });
});