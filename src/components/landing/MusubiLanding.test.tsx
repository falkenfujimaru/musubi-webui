import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import MusubiLanding from "./MusubiLanding";

afterEach(() => {
  cleanup();
});

describe("MusubiLanding", () => {
  it("renders Katakana navbar lockup, hero copy, infographic sections, and Futago monument", () => {
    render(<MusubiLanding />);

    expect(screen.getAllByText("ムスビ").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/Wire the mesh\./i)).toBeTruthy();
    expect(screen.getByText(/Ghost the firewall\./i)).toBeTruthy();
    expect(
      screen.getByText(/Ditch the boomer VPN choke point\./i),
    ).toBeTruthy();
    expect(
      screen.getByText(/Identity-first\. Post-quantum sealed\./i),
    ).toBeTruthy();
    expect(screen.getByLabelText("FUTAGO DEV")).toBeTruthy();
  });

  it("opens the Auth Modal with Google and GitHub as primary login buttons", () => {
    render(<MusubiLanding />);

    const triggers = screen.getAllByRole("button", {
      name: /Jack In with Google \/ GitHub/i,
    });
    fireEvent.click(triggers[0]);

    expect(
      screen.getByRole("heading", { name: /Jack in to Musubi/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /Continue with Google/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /Continue with GitHub/i }),
    ).toBeTruthy();
  });
});
