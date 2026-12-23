import { describe, expect, it } from "vitest";
import { PROJECTS, SHARED_STACK } from "@/data/projects";
import { FORMS } from "@/field/forms";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe("projects", () => {
  it("features exactly the four production projects", () => {
    expect(PROJECTS.map((p) => p.slug)).toEqual(["pitchedge-ai", "studybridge", "atlas-radio", "nebula-vpn"]);
    expect(FORMS).toHaveLength(PROJECTS.length);
  });

  it("puts each project's live site first", () => {
    for (const { links } of PROJECTS) expect(new URL(links[0].href).hostname).not.toBe("github.com");
  });

  it("links only over https", () => {
    for (const { href } of PROJECTS.flatMap((p) => p.links)) expect(new URL(href).protocol).toBe("https:");
  });

  it("keeps ink readable on every project colour, and every colour readable on the dark ground", () => {
    for (const { signal } of PROJECTS) {
      expect(contrast(signal, "#111416")).toBeGreaterThan(7);
      expect(contrast(signal, "#121517")).toBeGreaterThan(4.5);
    }
  });

  it("lists no shared tool that nothing uses", () => {
    for (const row of SHARED_STACK) expect(row.used.some(Boolean)).toBe(true);
  });
});
