import { describe, expect, it } from "vitest";
import { scoreline } from "@/lib/scoreline";

// Printed by PitchEdge's own scorelineProbabilities() for the same inputs.
const PITCHEDGE = [
  { input: [1.6, 1.1, -0.1], home: 0.4777448441267365, draw: 0.2725676076170169, away: 0.2496875482562461, over25: 0.5063749900856219, bothScore: 0.5442659487219454, top: [1, 1, 0.13011000942059026] },
  { input: [0.9, 1.8, 0.05], home: 0.19040604631659028, draw: 0.2180803069748923, away: 0.5915136467085176, over25: 0.5063739651518566, bothScore: 0.4898929936078545, top: [0, 1, 0.1264139648127104] },
  { input: [2.4, 0.7, -0.2], home: 0.7359152006497155, draw: 0.18940022448061397, away: 0.07468457486967113, over25: 0.5988195872218036, bothScore: 0.4728811631498142, top: [2, 0, 0.1297472867828418] },
] as const;

describe("scoreline", () => {
  it.each(PITCHEDGE)("matches PitchEdge for $input", ({ input, top, ...expected }) => {
    const result = scoreline(...(input as unknown as [number, number, number]));
    for (const key of ["home", "draw", "away", "over25", "bothScore"] as const) expect(result[key]).toBeCloseTo(expected[key], 12);
    const [h, a, p] = top;
    expect(result.grid[h][a]).toBeCloseTo(p, 12);
    expect(Math.max(...result.grid.flat())).toBeCloseTo(p, 12);
  });

  it("stays a valid distribution at every slider limit", () => {
    for (const home of [0.2, 3.5])
      for (const away of [0.2, 3.5])
        for (const rho of [-0.2, 0.1]) {
          const { grid, home: h, draw, away: a } = scoreline(home, away, rho);
          expect(grid.flat().every((p) => p >= 0)).toBe(true);
          expect(h + draw + a).toBeCloseTo(1, 10);
        }
  });
});
