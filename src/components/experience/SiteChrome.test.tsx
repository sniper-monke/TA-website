import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "./SiteChrome";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    search,
    params,
    ...props
  }: {
    to: string;
    children: ReactNode;
    search?: { family?: string };
    params?: { family: string };
  }) => (
    <a
      href={
        search?.family
          ? `${to}?family=${search.family}`
          : params
            ? to.replace("$family", params.family)
            : to
      }
      {...props}
    >
      {children}
    </a>
  ),
  useLocation: ({ select }: { select: (location: { pathname: string; href: string }) => string }) =>
    select({ pathname: "/products", href: "/products" }),
}));
vi.mock("@/reference/context/BasketContext", () => ({ useBasket: () => ({ count: 3 }) }));
afterEach(cleanup);

describe("Mobile navigation", () => {
  it("opens an accessible modal, locks scrolling and restores focus on Escape", async () => {
    render(<SiteHeader />);
    const trigger = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Explore Timber Acoustics" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(document.body).toHaveAttribute("data-scroll-locked", "1");
    expect(within(dialog).getByRole("link", { name: "Your bag 3" })).toHaveAttribute(
      "href",
      "/basket",
    );
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(document.body).not.toHaveAttribute("data-scroll-locked");
  });

  it("closes when a visitor chooses a category and exposes the active page", async () => {
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const menu = screen.getByRole("navigation", { name: "Mobile" });
    fireEvent.click(within(menu).getByText("Products", { exact: true }));
    expect(within(menu).getByRole("link", { name: "Explore Our Products" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    const category = within(menu).getByRole("link", { name: "Diffusers" });
    expect(category).toHaveAttribute("href", "/collections/diffusion");
    category.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(category);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
