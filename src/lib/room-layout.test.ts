import { describe, expect, it } from "vitest";
import { makeRoom, maxPreviewPanels, planPanels } from "./room-layout";
import { estimateCoverage, readCoverageInput } from "./panel-coverage";

describe("Room planner geometry", () => {
  it("uses the actual perimeter and ceiling area of irregular shapes", () => {
    const rectangle = makeRoom(5, 10, 3, "rectangle");
    expect(rectangle.surface).toBe(140);
    const corner = makeRoom(5, 10, 3, "l-shape");
    expect(corner.walls).toHaveLength(6);
    expect(corner.floorArea).toBe(42);
    expect(corner.surface).toBe(132);
    const angled = makeRoom(5, 10, 3, "angled");
    expect(angled.walls).toHaveLength(5);
    expect(angled.surface).toBeCloseTo(47.75 + (25.5 + Math.hypot(1.5, 3)) * 3);
    expect(
      estimateCoverage(
        readCoverageInput({ width: 5, length: 10, height: 3, unit: "m", shape: "l-shape" }),
      )?.surface,
    ).toBe(132);
  });

  it("keeps selected-wall panels on the wall and inside its dimensions", () => {
    const room = makeRoom(3, 6, 2.4, "rectangle");
    const positions = planPanels(room, { width: 0.6, height: 1.2 }, 30, "wall-1");
    expect(positions).toHaveLength(4);
    expect(
      positions.every(
        ({ surface, x, y, z }) =>
          surface === "wall-1" && x >= 0.3 && x <= 2.7 && y >= 0.6 && y <= 1.8 && z === 0,
      ),
    ).toBe(true);
    expect(planPanels(room, { width: 4, height: 3 }, 8, "wall-1")).toEqual([]);
  });

  it("keeps ceiling panels out of the L corner and clips preview work for large estimates", () => {
    const room = makeRoom(500, 700, 3, "l-shape");
    const positions = planPanels(room, { width: 0.6, height: 1.2 }, 100_000, "ceiling");
    expect(positions).toHaveLength(maxPreviewPanels);
    expect(
      positions.every(
        ({ surface, x, z }) => surface === "ceiling" && (x + 0.3 <= 300 || z + 0.6 <= 420),
      ),
    ).toBe(true);
  });
});
