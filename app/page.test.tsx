import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import Home from "./page";

describe("Home primary CTA accessibility regression", () => {
  it("renders the primary CTA as a visible link with a descriptive accessible name and destination", () => {
    render(<Home />);

    const cta = screen.getByRole("link", { name: "Browse invoices" });
    expect(cta).toBeVisible();
    expect(cta).toHaveAttribute("href", "#invoices");
    expect(cta).toHaveClass("btn", "btn-primary");
  });

  it("places the primary CTA as the first keyboard-focusable control in main", async () => {
    const user = userEvent.setup();
    render(<Home />);

    const main = screen.getByRole("main");
    const cta = within(main).getByRole("link", { name: "Browse invoices" });

    await user.tab();
    expect(cta).toHaveFocus();
  });

  it("does not regress to a button role, negative tabindex, or aria-hidden CTA", () => {
    render(<Home />);

    const cta = screen.getByRole("link", { name: "Browse invoices" });
    expect(screen.queryByRole("button", { name: "Browse invoices" })).not.toBeInTheDocument();
    expect(cta).not.toHaveAttribute("aria-hidden", "true");
    expect(cta).not.toHaveAttribute("tabindex", "-1");
    expect(cta.textContent?.trim().length).toBeGreaterThan(0);
  });

  it("keeps the primary CTA accessible name distinct from the secondary CTA", () => {
    render(<Home />);

    const primaryLinks = screen.getAllByRole("link", { name: "Browse invoices" });
    const secondaryLinks = screen.getAllByRole("link", { name: "Read the docs" });

    expect(primaryLinks).toHaveLength(1);
    expect(secondaryLinks).toHaveLength(1);
    expect(primaryLinks[0]).not.toBe(secondaryLinks[0]);
  });
});
