import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, beforeEach, vi } from "vitest";
import { Calculator } from "./pages/Calculator";

describe("Calculator", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("sizes the documented 1OZ example on load after switching contract", async () => {
    const user = userEvent.setup();
    render(<Calculator />);

    await user.selectOptions(screen.getByLabelText(/contract/i), "1OZ");

    expect(screen.getByTestId("recommended-contracts")).toHaveTextContent("7");
    expect(screen.getByText("$94.50")).toBeInTheDocument();
    expect(screen.getByText("1 : 2.22")).toBeInTheDocument();
    expect(screen.getByText("RISK NEAR LIMIT")).toBeInTheDocument();
  });

  it("applies a risk preset", async () => {
    const user = userEvent.setup();
    render(<Calculator />);
    await user.click(screen.getByRole("button", { name: "$50.00" }));
    expect(screen.getByRole("button", { name: "$50.00" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("shows a LONG validation message when stop is above entry", async () => {
    const user = userEvent.setup();
    render(<Calculator />);
    const stop = screen.getByLabelText(/^stop price$/i);
    await user.clear(stop);
    await user.type(stop, "4500");
    expect(
      screen.getByText(/LONG trade: Stop price must be below entry price/i),
    ).toBeInTheDocument();
  });

  it("copies a summary", async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    render(<Calculator />);
    await user.click(screen.getByRole("button", { name: /copy summary/i }));
    expect(spy).toHaveBeenCalled();
    expect(await screen.findByRole("button", { name: /copied/i })).toBeInTheDocument();
  });
});
