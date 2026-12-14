import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { getCatalogue } from "@/lib/commerce";
import Products from "./Products";

vi.mock("@/lib/commerce", () => ({ getCatalogue: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/products">{children}</a>,
  useNavigate: () => vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

it("shows a loading state, exposes a failed request, then renders the empty state after retry", async () => {
  let failRequest: (error: Error) => void = () => {};
  vi.mocked(getCatalogue)
    .mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          failRequest = reject;
        }),
    )
    .mockResolvedValueOnce({ products: [], families: [] });
  const client = new QueryClient();
  render(
    <QueryClientProvider client={client}>
      <Products view="all" />
    </QueryClientProvider>,
  );
  expect(screen.getByRole("status")).toHaveTextContent("Loading products");
  await act(async () => failRequest(new Error("Catalogue unavailable")));
  expect(await screen.findByText("Catalogue unavailable")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByTestId("empty-state")).toHaveTextContent("No products match");
  expect(getCatalogue).toHaveBeenCalledTimes(2);
  client.clear();
});
