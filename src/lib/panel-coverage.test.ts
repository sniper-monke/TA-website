import { describe, expect, it } from "vitest";
import { estimateCoverage, readCoverageInput } from "./panel-coverage";

const sample = { length: 15, width: 8, height: 8, unit: "ft", panel: "24x48", coverage: 15 };
const estimate = (raw: Record<string, unknown>) => estimateCoverage(readCoverageInput(raw));

describe("Panel coverage estimator", () => {
  it("uses four walls and the ceiling and produces equivalent counts in feet and metres", () => {
    expect(estimate(sample)?.count).toBe(10);
    expect(
      estimate({ ...sample, length: 4.572, width: 2.4384, height: 2.4384, unit: "m" })?.count,
    ).toBe(10);
  });

  it("does not add a panel for floating-point error at an exact whole-panel count", () => {
    expect(estimate({ length: 4, width: 4, height: 1, coverage: 100 })?.count).toBe(4);
  });

  it.each([
    { length: "" },
    { length: "abc" },
    { width: 0 },
    { height: -1 },
    { coverage: 101 },
    { coverage: "", calculate: 1 },
    { unit: "yards" },
    { panel: "missing" },
  ])("rejects invalid input %j", (invalid) => {
    expect(estimate({ ...sample, ...invalid })).toBeNull();
  });
});
