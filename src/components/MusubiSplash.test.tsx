import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { globalMetaTitle } from "@utils/meta";
import MusubiSplash from "@/components/MusubiSplash";

afterEach(cleanup);

describe("Musubi brand", () => {
  it("uses the Musubi document title", () => {
    expect(globalMetaTitle).toBe("Musubi");
  });

  it("renders the minimal splash copy and status role", () => {
    render(<MusubiSplash />);
    const status = screen.getByRole("status");
    expect(status.textContent).toContain("ムスビ");
    expect(status.textContent).toContain("MUSUBI");
    expect(status.textContent).toContain("MESH NETWORK");
  });
});
