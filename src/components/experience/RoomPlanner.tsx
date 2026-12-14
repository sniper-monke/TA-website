import { useMemo, useState } from "react";
import { Box, Layers } from "lucide-react";
import { estimateCoverage, type CoverageInput } from "@/lib/panel-coverage";
import { panelDepth, planPanels, roomShapes, type RoomGeometry } from "@/lib/room-layout";
import { RoomPerspective } from "./RoomPerspective";
import type { RoomSceneLayout } from "./room-planner-scene";

function FloorPlan({ room, panel, placements, surface }: RoomSceneLayout) {
  const scale = 370 / Math.max(room.width, room.length);
  const x = (value: number) => 240 + (value - room.width / 2) * scale;
  const z = (value: number) => 220 + (value - room.length / 2) * scale;

  return (
    <svg
      className="ta-room-plan"
      viewBox="0 0 480 440"
      role="img"
      aria-label={`${roomShapes[room.shape].label} room floor plan showing wall and ceiling panel positions`}
    >
      <polygon
        className="ta-room-plan-floor"
        points={room.corners.map(([px, pz]) => `${x(px)},${z(pz)}`).join(" ")}
      />
      {room.walls.map((wall) => {
        const [x1, z1] = wall.start;
        const [x2, z2] = wall.end;
        const [dx, dz] = wall.direction;
        return (
          <g key={wall.id}>
            <line
              className="ta-room-plan-wall"
              data-selected={surface === wall.id}
              x1={x(x1)}
              y1={z(z1)}
              x2={x(x2)}
              y2={z(z2)}
            />
            <text x={x((x1 + x2) / 2) + dz * 17} y={z((z1 + z2) / 2) - dx * 17}>
              {wall.label}
            </text>
          </g>
        );
      })}
      {placements.map(({ surface, x: px, y, z: pz }) => {
        const wall = room.walls.find((item) => item.id === surface);
        if (!wall) {
          return (
            <rect
              key={`ceiling-${px}-${pz}`}
              className="ta-room-plan-ceiling"
              x={x(px - panel.width / 2)}
              y={z(pz - panel.height / 2)}
              width={panel.width * scale}
              height={panel.height * scale}
              rx="2"
            />
          );
        }
        const [dx, dz] = wall.direction;
        const offset = (panelDepth + 0.045) * scale;
        return (
          <line
            key={`${surface}-${px}-${y}-${pz}`}
            className="ta-room-plan-panel"
            x1={x(px - (dx * panel.width) / 2) - dz * offset}
            x2={x(px + (dx * panel.width) / 2) - dz * offset}
            y1={z(pz - (dz * panel.width) / 2) + dx * offset}
            y2={z(pz + (dz * panel.width) / 2) + dx * offset}
          />
        );
      })}
    </svg>
  );
}

export function RoomPlanner({ input }: { input: CoverageInput }) {
  const [view, setView] = useState<"plan" | "3d">("plan");
  const [placement, setPlacement] = useState("all");
  const estimate = useMemo(() => estimateCoverage(input), [input]);
  const room = estimate?.room;
  const surface =
    placement === "ceiling" || room?.walls.some(({ id }) => id === placement) ? placement : "all";
  const layout = useMemo(() => {
    if (!estimate) return null;
    const panel = { width: estimate.panel.width * 0.0254, height: estimate.panel.height * 0.0254 };
    return {
      room: estimate.room,
      panel,
      surface,
      placements: planPanels(estimate.room, panel, estimate.count, surface),
    };
  }, [estimate, surface]);
  const surfaceName =
    surface === "all"
      ? "walls and ceiling"
      : surface === "ceiling"
        ? "ceiling"
        : room?.walls.find(({ id }) => id === surface)?.label.toLowerCase();
  const plan = layout && <FloorPlan {...layout} />;

  return (
    <section className="ta-room-planner" aria-labelledby="room-planner-heading">
      <div className="ta-room-planner-header">
        <div>
          <h2 id="room-planner-heading">Room planner</h2>
          <p>
            {room
              ? roomShapes[room.shape].note
              : "Enter your room dimensions and choose a panel to preview the layout."}
          </p>
        </div>
        <div className="ta-room-view-choice" role="group" aria-label="Room view">
          <button type="button" aria-pressed={view === "plan"} onClick={() => setView("plan")}>
            <Layers size={16} aria-hidden="true" /> Floor plan
          </button>
          <button type="button" aria-pressed={view === "3d"} onClick={() => setView("3d")}>
            <Box size={16} aria-hidden="true" /> 3D view
          </button>
        </div>
      </div>
      {layout && estimate ? (
        <>
          <label className="ta-room-placement">
            Panel placement
            <select value={surface} onChange={(event) => setPlacement(event.target.value)}>
              <option value="all">Walls and ceiling</option>
              {layout.room.walls.map(({ id, label }) => (
                <option value={id} key={id}>
                  {label}
                </option>
              ))}
              <option value="ceiling">Ceiling only</option>
            </select>
          </label>
          {view === "3d" ? (
            <RoomPerspective layout={layout} fallback={plan} />
          ) : (
            <div className="ta-room-viewport">{plan}</div>
          )}
          <div className="ta-room-legend" aria-label="Panel legend">
            <span>Wall panels</span>
            <span>Ceiling panels</span>
          </div>
          <p className="ta-room-layout-count">
            {layout.placements.length} of {estimate.count} estimated panels shown on the{" "}
            {surfaceName}.
          </p>
          <p className="ta-room-layout-note">
            {layout.placements.length < estimate.count
              ? "The preview shows up to 120 panels and only draws panels that fit on the selected surfaces. "
              : ""}
            The layout illustrates fit and spacing. Check doors, windows and placement before
            installing.
          </p>
        </>
      ) : (
        <div className="ta-room-viewport ta-room-viewport-empty">
          <p>
            Use positive dimensions, a supported panel size and a coverage target of up to 100%.
          </p>
        </div>
      )}
    </section>
  );
}
