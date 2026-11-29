import { describe, expect, it } from "vitest";
import { analyze, SAMPLE_TEXT } from "../lib/kidney-engine";

describe("kidney meal analyzer", () => {
  const { labs, results, recipe } = analyze(SAMPLE_TEXT);
  const status = (id: string) => results.find((r) => r.id === id)?.status;
  it("reads stage and labs from speech", () => {
    expect(labs).toMatchObject({ stage: 4, sodium: 138, potassium: 5.9, phosphorus: 5.2 });
  });
  it("puts potato in yellow with double-boiling tip", () => {
    expect(status("potato")).toBe("yellow");
    expect(results.find((r) => r.id === "potato")?.tip).toMatch(/double-boil/);
  });
  it("marks spinach and banana red with high potassium", () => {
    expect(status("spinach")).toBe("red");
    expect(status("banana")).toBe("red");
  });
  it("keeps lauki, ridge gourd, rice and apple green", () => {
    for (const id of ["lauki", "turai", "rice", "apple"]) expect(status(id)).toBe("green");
  });
  it("recipe never uses red ingredients", () => {
    expect(recipe?.ingredients.some((i) => /Spinach|Banana/.test(i))).toBe(false);
  });
});
