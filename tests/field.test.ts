import { describe, expect, it } from "vitest";
import { buildField, buildFieldInSlices, FORMS, TUNNEL_LENGTH } from "@/field/forms";

describe("point field", () => {
  it.each([4600, 8600])("fills every form with %i finite points", (count) => {
    const field = buildField(count);
    for (const name of FORMS) {
      const data = field.forms[name];
      expect(data).toHaveLength(count * 4);
      expect(data.every(Number.isFinite)).toBe(true);
    }
    expect(field.seeds.every((s) => s >= 0 && s < 1)).toBe(true);
  });

  it("is the same on every visit", () => expect(buildField(500).forms).toEqual(buildField(500).forms));

  it("is the same when built in slices", async () => expect(await buildFieldInSlices(500)).toEqual(buildField(500)));

  it("keeps tunnel distances inside one wrap", () => {
    const { forms, count } = buildField(4600);
    for (let i = 0; i < count; i++) {
      expect(forms.nebula[i * 4 + 2]).toBeGreaterThanOrEqual(0);
      expect(forms.nebula[i * 4 + 2]).toBeLessThanOrEqual(TUNNEL_LENGTH);
    }
  });

  it("thins evenly, so the first half still spans the whole globe", () => {
    const { forms, count } = buildField(8600);
    const xs = Array.from({ length: count / 2 }, (_, i) => forms.atlas[i * 4]);
    expect(Math.min(...xs)).toBeLessThan(-1.7);
    expect(Math.max(...xs)).toBeGreaterThan(1.7);
  });
});
