import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ClaimCounter } from "./ClaimCounter";
import { fetchClaims } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  fetchClaims: vi.fn(),
}));

const fetchClaimsMock = vi.mocked(fetchClaims);

describe("ClaimCounter", () => {
  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
  });

  it("shows the claim total from the API", async () => {
    fetchClaimsMock.mockResolvedValue([
      { slug: "api-rest", titulo: "APIs REST", ordem: 1 },
      { slug: "testing", titulo: "Testing", ordem: 2 },
    ]);

    render(<ClaimCounter />);

    expect(await screen.findByText("0 / 2")).toBeTruthy();
  });

  it("shows the default total when the API fails", async () => {
    fetchClaimsMock.mockRejectedValue(new Error("API unavailable"));

    render(<ClaimCounter />);

    expect(await screen.findByText("0 / 12")).toBeTruthy();
    expect(fetchClaimsMock).toHaveBeenCalledOnce();
  });
});