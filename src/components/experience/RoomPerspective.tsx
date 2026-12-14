import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import type { createRoomPlannerScene, RoomSceneLayout } from "./room-planner-scene";

export function RoomPerspective({
  layout,
  fallback,
}: {
  layout: RoomSceneLayout;
  fallback: ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof createRoomPlannerScene> | null>(null);
  const current = useRef(layout);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    current.current = layout;
    try {
      engine.current?.update(layout);
    } catch {
      engine.current?.dispose();
      engine.current = null;
      setStatus("failed");
    }
  }, [layout]);

  useEffect(() => {
    const element = host.current;
    if (import.meta.env.SSR || !element) return;
    let active = true;
    let expired = false;
    let scene: ReturnType<typeof createRoomPlannerScene> | undefined;
    const release = () => {
      engine.current = null;
      scene?.dispose();
      scene = undefined;
    };
    const fail = () => {
      if (!active) return;
      release();
      setStatus("failed");
    };
    const deadline = window.setTimeout(() => {
      expired = true;
      fail();
    }, 12000);
    void import("./room-planner-scene")
      .then(({ createRoomPlannerScene }) => {
        if (!active || expired) return;
        scene = createRoomPlannerScene(element, fail);
        engine.current = scene;
        scene.update(current.current);
        setStatus("ready");
      })
      .catch(fail)
      .finally(() => window.clearTimeout(deadline));
    return () => {
      active = false;
      window.clearTimeout(deadline);
      release();
    };
  }, [attempt]);

  return (
    <>
      <div className="ta-room-viewport">
        <div className="ta-room-canvas" ref={host} data-ready={status === "ready"} />
        {status !== "ready" && fallback}
      </div>
      {status === "ready" ? (
        <div className="ta-room-camera">
          <button
            type="button"
            aria-label="Rotate view left"
            onClick={() => engine.current?.setView("left")}
          >
            <ArrowLeft size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Rotate view right"
            onClick={() => engine.current?.setView("right")}
          >
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => engine.current?.setView("above")}>
            Top view
          </button>
          <button type="button" onClick={() => engine.current?.setView("perspective")}>
            <RotateCcw size={16} aria-hidden="true" /> Reset view
          </button>
          <p>Drag to rotate. Scroll or pinch to zoom.</p>
        </div>
      ) : (
        <div className="ta-room-camera" role="status">
          <p>
            {status === "loading"
              ? "Loading the 3D view…"
              : "The 3D view is unavailable. You can keep using the floor plan and calculator."}
          </p>
          {status === "failed" && (
            <button
              type="button"
              onClick={() => {
                setStatus("loading");
                setAttempt((value) => value + 1);
              }}
            >
              Retry 3D view
            </button>
          )}
        </div>
      )}
    </>
  );
}
