import { describe, expect, it } from "vitest";
import { dominantColor } from "@/lib/poster-color";

const pixels = (...groups: [number, [number, number, number]][]) =>
  groups.flatMap(([n, [r, g, b]]) => Array.from({ length: n }, () => [r, g, b, 255]).flat());

describe("dominantColor", () => {
  it("picks the poster's strongest colour over a dark background", () => {
    const [r, g, b] = dominantColor(pixels([60, [20, 20, 24]], [30, [200, 40, 30]], [10, [40, 60, 180]]));
    expect(r).toBeGreaterThan(150);
    expect(r).toBeGreaterThan(g * 2);
    expect(r).toBeGreaterThan(b * 2);
  });

  it("gives a neutral gray for a black and white poster", () => {
    const [r, g, b] = dominantColor(pixels([50, [30, 30, 30]], [50, [220, 220, 220]]));
    expect(r).toBe(g);
    expect(g).toBe(b);
  });

  it("brightens a dark colour so the glow shows on black", () => {
    const [, , b] = dominantColor(pixels([100, [20, 30, 90]]));
    expect(b).toBeGreaterThanOrEqual(190);
  });
});
