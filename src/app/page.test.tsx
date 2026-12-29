import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import HomePage from "./page";

describe("HomePage", () => {
  it("identifies the product and its honest foundation status", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /every match\.\s*one clear tournament\./i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Foundation phase")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Open persisted demo" }),
    ).toHaveAttribute("href", "/demo");
    expect(
      screen.getByText(/no tournament records are shown until/i),
    ).toBeInTheDocument();
  });

  it("lists the three approved product experiences", () => {
    render(<HomePage />);

    expect(screen.getByText("Tournament administration")).toBeInTheDocument();
    expect(screen.getByText("Player and member portal")).toBeInTheDocument();
    expect(
      screen.getByText("Public draws, schedules, and results"),
    ).toBeInTheDocument();
  });
});
