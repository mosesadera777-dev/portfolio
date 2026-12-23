import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PROJECTS } from "@/data/projects";
import { field } from "@/field/controller";

const hex = ({ r, g, b }: { r: number; g: number; b: number }) => "#" + [r, g, b].map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("");

describe("field controller", () => {
  beforeEach(() => {
    vi.stubGlobal("window", { matchMedia: () => ({ matches: false }) });
    vi.stubGlobal("document", { documentElement: { dataset: {} } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("has the final colour and place ready when the flat picture is drawn", () => {
    const drawn: string[] = [];
    const stop = field.subscribe(() => drawn.push(`${hex(field.state.accent)} ${field.state.x}`));
    field.place({ x: -0.42, y: 0, scale: 1 });
    field.tune(2);
    field.tune(4);
    stop();
    expect(drawn).toEqual([PROJECTS[0].signal, PROJECTS[2].signal, PROJECTS[4].signal].map((colour) => `${colour} -0.42`));
  });

  it("finishes a change at once when the 3D scene is lost halfway", () => {
    field.setAnimated(true);
    field.tune(1);
    expect(hex(field.state.accent)).toBe(PROJECTS[4].signal);
    field.setAnimated(false);
    expect(hex(field.state.accent)).toBe(PROJECTS[1].signal);
    expect([...field.state.mix]).toEqual([0, 1, 0, 0, 0]);
  });
});
