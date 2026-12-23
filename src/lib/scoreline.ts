/**
 * Scoreline probabilities from expected goals: two Poisson distributions with the
 * Dixon-Coles correction for low scores. Same maths as PitchEdge's `dixon-coles.ts`;
 * tests/scoreline.test.ts checks it against that module's output.
 */
const MAX_GOALS = 10;

export interface Scoreline {
  /** grid[home][away], 0 to 10 goals each, summing to 1. */
  grid: number[][];
  home: number;
  draw: number;
  away: number;
  over25: number;
  bothScore: number;
}

function poisson(rate: number): number[] {
  const out = [Math.exp(-rate)];
  for (let k = 1; k <= MAX_GOALS; k++) out.push((out[k - 1] * rate) / k);
  return out;
}

function lowScoreFactor(h: number, a: number, home: number, away: number, rho: number): number {
  if (h === 0 && a === 0) return 1 - home * away * rho;
  if (h === 0 && a === 1) return 1 + home * rho;
  if (h === 1 && a === 0) return 1 + away * rho;
  if (h === 1 && a === 1) return 1 - rho;
  return 1;
}

export function scoreline(home: number, away: number, rho: number): Scoreline {
  // Keep every corrected probability non-negative.
  const lo = Math.max(-1 / Math.max(home, 1e-9), -1 / Math.max(away, 1e-9));
  const hi = Math.min(1 / Math.max(home * away, 1e-9), 1);
  const r = Math.min(hi, Math.max(lo, rho));

  const ph = poisson(home);
  const pa = poisson(away);
  const grid = ph.map((x, h) => pa.map((y, a) => x * y * lowScoreFactor(h, a, home, away, r)));
  const total = grid.flat().reduce((s, p) => s + p, 0);

  const out: Scoreline = { grid, home: 0, draw: 0, away: 0, over25: 0, bothScore: 0 };
  grid.forEach((row, h) =>
    row.forEach((raw, a) => {
      const p = raw / total;
      row[a] = p;
      if (h > a) out.home += p;
      else if (h === a) out.draw += p;
      else out.away += p;
      if (h + a > 2) out.over25 += p;
      if (h > 0 && a > 0) out.bothScore += p;
    }),
  );
  return out;
}

export const percent = (p: number) => `${(p * 100).toFixed(1)}%`;
