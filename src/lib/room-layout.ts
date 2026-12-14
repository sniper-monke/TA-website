export const roomShapes = {
  rectangle: { label: "Rectangular", note: "Enter the inside dimensions of the room." },
  "l-shape": {
    label: "L-shaped",
    note: "Enter the overall dimensions. The preset removes a corner measuring 40% of the width and 40% of the length.",
  },
  angled: {
    label: "Angled corner",
    note: "Enter the overall dimensions. The preset clips a corner with a diagonal between points 30% of the width and length from the corner.",
  },
} as const;

export type RoomShape = keyof typeof roomShapes;
type Point = readonly [x: number, z: number];

export function makeRoom(width: number, length: number, height: number, shape: RoomShape) {
  const corners: Point[] = [
    [0, 0],
    [width, 0],
  ];
  if (shape === "l-shape") {
    corners.push([width, length * 0.6], [width * 0.6, length * 0.6], [width * 0.6, length]);
  } else if (shape === "angled") {
    corners.push([width, length * 0.7], [width * 0.7, length]);
  } else {
    corners.push([width, length]);
  }
  corners.push([0, length]);

  const walls = corners.map(([x, z], index) => {
    const [endX, endZ] = corners[(index + 1) % corners.length]!;
    const span = Math.hypot(endX - x, endZ - z);
    return {
      id: `wall-${index + 1}`,
      label: `Wall ${index + 1}`,
      start: [x, z] as Point,
      end: [endX, endZ] as Point,
      direction: [(endX - x) / span, (endZ - z) / span] as Point,
      span,
    };
  });

  const floorArea =
    walls.reduce((area, { start: [x, z], end: [endX, endZ] }) => area + x * endZ - z * endX, 0) / 2;
  const perimeter = walls.reduce((sum, wall) => sum + wall.span, 0);
  const surface = perimeter * height + floorArea;
  return { width, length, height, shape, corners, walls, floorArea, surface };
}

export type RoomGeometry = ReturnType<typeof makeRoom>;
export type RoomWall = RoomGeometry["walls"][number];
export type PanelPlacement = {
  surface: string;
  x: number;
  y: number;
  z: number;
};
export const maxPreviewPanels = 120;
export const panelDepth = 0.045;
const gap = 0.08;

function gridCentres(span: number, size: number) {
  const count = Math.floor((span - gap + Number.EPSILON * span * 4) / (size + gap));
  const shown = Math.min(Math.max(count, 0), maxPreviewPanels);
  return Array.from({ length: shown }, (_, index) => {
    const slot = Math.floor(((index + 0.5) * count) / shown);
    return span / 2 + (slot - (count - 1) / 2) * (size + gap);
  });
}

function insideRoom(room: RoomGeometry, x: number, z: number) {
  if (room.shape === "l-shape") return x <= room.width * 0.6 || z <= room.length * 0.6;
  if (room.shape === "angled") return x / room.width + z / room.length <= 1.7;
  return true;
}

export function planPanels(
  room: RoomGeometry,
  panel: { width: number; height: number },
  count: number,
  surface: string,
) {
  const placements = room.walls.flatMap((wall) => {
    if (surface !== "all" && surface !== wall.id) return [];
    return [
      {
        id: wall.id,
        points: gridCentres(room.height, panel.height).flatMap((y) =>
          gridCentres(wall.span, panel.width).map((distance) => ({
            surface: wall.id,
            x: wall.start[0] + distance * wall.direction[0],
            y,
            z: wall.start[1] + distance * wall.direction[1],
          })),
        ),
      },
    ];
  });
  if (surface === "all" || surface === "ceiling") {
    placements.push({
      id: "ceiling",
      points: gridCentres(room.length, panel.height).flatMap((z) =>
        gridCentres(room.width, panel.width)
          .filter((x) => insideRoom(room, x + panel.width / 2 + gap, z + panel.height / 2 + gap))
          .map((x) => ({ surface: "ceiling", x, y: room.height, z })),
      ),
    });
  }

  const budget = Math.min(count, maxPreviewPanels);
  const allocations = placements.map(() => 0);
  let remaining = budget;
  while (remaining > 0) {
    let placed = 0;
    placements.forEach(({ points }, index) => {
      const allocated = allocations[index]!;
      if (remaining > 0 && allocated < points.length) {
        allocations[index] = allocated + 1;
        remaining--;
        placed++;
      }
    });
    if (placed === 0) break;
  }

  return placements.flatMap(({ points }, index) =>
    Array.from(
      { length: allocations[index]! },
      (_, slot) => points[Math.floor(((slot + 0.5) * points.length) / allocations[index]!)]!,
    ),
  );
}
