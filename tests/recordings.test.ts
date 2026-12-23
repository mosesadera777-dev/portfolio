import { describe, expect, it } from "vitest";
import { PROBLEMS, transcript, type Line } from "@/instruments/recordings";

const asks = (lines: Line[]) => lines.filter(([kind]) => kind === "ask");
const steps = (lines: Line[]) => lines.flatMap(([, text]) => text.match(/^Step (\d) of 5/)?.[1] ?? []);

describe("installer replay", () => {
  it("offers six different PCs, and only the one without a problem needs no answer", () => {
    expect(new Set(PROBLEMS.map((p) => p.label)).size).toBe(6);
    expect(PROBLEMS.filter((p) => !p.reply).map((p) => p.label)).toEqual(["Nothing at all"]);
  });

  it.each(PROBLEMS.filter((p) => p.reply))("waits at its one question: $label", (problem) => {
    const lines = transcript(problem, false);
    expect(asks(lines)).toHaveLength(1);
    expect(lines.at(-1)![0]).toBe("ask");
  });

  it.each(PROBLEMS)("runs all five steps to the end once answered: $label", (problem) => {
    const lines = transcript(problem, true);
    expect(steps(lines)).toEqual(["1", "2", "3", "4", "5"]);
    expect(lines.at(-1)).toEqual(["ok", "PowerPoint is installed"]);
  });

  it("starts from the top again when the script had stopped", () => {
    const [stopped] = PROBLEMS.filter((p) => p.ends);
    expect(transcript(stopped, true)).toEqual(transcript(PROBLEMS.at(-1)!, false));
  });
});
