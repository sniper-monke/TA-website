import { makeRoom, roomShapes, type RoomShape } from "./room-layout";

export const dimensions = ["length", "width", "height"] as const;
export const panels = {
  "24x48": { label: "24 × 48 in (2 × 4 ft)", width: 24, height: 48 },
  "20x40": { label: "20 × 40 in", width: 20, height: 40 },
  "30x60": { label: "30 × 60 in (2.5 × 5 ft)", width: 30, height: 60 },
};

export function readCoverageInput(raw: Record<string, unknown>) {
  const read = (name: string) => {
    const value = raw[name];
    if (typeof value === "string" || typeof value === "number") return String(value);
    return "";
  };
  return {
    length: read("length"),
    width: read("width"),
    height: read("height"),
    unit: read("unit") || "ft",
    panel: read("panel") || "24x48",
    coverage: read("coverage") || (raw["calculate"] ? "" : "15"),
    calculate: String(raw["calculate"] ?? ""),
    shape: read("shape") || "rectangle",
  };
}

export type CoverageInput = ReturnType<typeof readCoverageInput>;
const positiveNumber = (raw: string) => {
  const value = /^\s*(?:\d+(?:\.\d*)?|\.\d+)\s*$/.test(raw) ? Number(raw) : NaN;
  return Number.isFinite(value) && value > 0 ? value : NaN;
};

export function estimateCoverage(input: CoverageInput) {
  const factor = input.unit === "m" ? 1 : input.unit === "ft" ? 0.3048 : NaN;
  const panel = Object.hasOwn(panels, input.panel)
    ? panels[input.panel as keyof typeof panels]
    : undefined;
  const [length, width, height] = dimensions.map((key) => positiveNumber(input[key]) * factor) as [
    number,
    number,
    number,
  ];
  const coverage = positiveNumber(input.coverage);
  if (
    !panel ||
    ![length, width, height, coverage].every(Number.isFinite) ||
    coverage > 100 ||
    !Object.hasOwn(roomShapes, input.shape)
  )
    return null;

  const room = makeRoom(width, length, height, input.shape as RoomShape);
  const { surface } = room;
  const area = surface * (coverage / 100);
  const count = area / (panel.width * panel.height * 0.0254 ** 2);
  if (!(count > 0) || !Number.isSafeInteger(Math.ceil(count))) return null;

  // Avoid an extra panel when unit conversion leaves a whole number a few ULPs high.
  const nearest = Math.round(count);
  const rounded =
    nearest > 0 && Math.abs(count - nearest) <= Number.EPSILON * count * 4
      ? nearest
      : Math.ceil(count);
  return { count: rounded, area, surface, panel, room };
}
