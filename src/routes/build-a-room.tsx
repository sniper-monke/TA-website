import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageIntro } from "@/components/experience/PageIntro";
import { PanelCoverage } from "@/components/experience/PanelCoverage";
import { RoomPlanner } from "@/components/experience/RoomPlanner";
import { readCoverageInput, type CoverageInput } from "@/lib/panel-coverage";
import coverageCss from "../panel-coverage.css?url";

export const Route = createFileRoute("/build-a-room")({
  validateSearch: (
    raw,
  ): Partial<Record<keyof ReturnType<typeof readCoverageInput>, string | number>> =>
    Object.fromEntries(
      ["length", "width", "height", "unit", "panel", "coverage", "calculate", "shape"].flatMap(
        (key) => {
          const value = raw[key];
          return typeof value === "string" || typeof value === "number" ? [[key, value]] : [];
        },
      ),
    ),
  head: () => ({
    meta: [
      { title: "Build a Room | Timber Acoustics" },
      {
        name: "description",
        content:
          "Preview an acoustic panel layout in 3D and estimate coverage using your room shape and dimensions.",
      },
    ],
    links: [{ rel: "stylesheet", href: coverageCss }],
  }),
  component: BuildARoom,
});

function BuildARoom() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const input = readCoverageInput(search);
  if (!input.length && !input.width && !input.height && !input.calculate) {
    Object.assign(
      input,
      input.unit === "m"
        ? { length: "4.57", width: "3.66", height: "2.44" }
        : { length: "15", width: "12", height: "8" },
    );
  }
  const key = JSON.stringify(input);
  const [draft, setDraft] = useState<{ key: string; input: CoverageInput } | null>(null);
  const [reset, setReset] = useState(0);
  const preview = draft?.key === key ? draft.input : input;
  const isStale = Boolean(
    input.calculate &&
    Object.entries(preview).some(
      ([field, value]) => field !== "calculate" && value !== input[field as keyof CoverageInput],
    ),
  );
  const calculate = (value: CoverageInput) => {
    void navigate({
      search: {
        ...value,
        length: Number(value.length),
        width: Number(value.width),
        height: Number(value.height),
        coverage: Number(value.coverage),
        calculate: 1,
      },
      resetScroll: false,
    });
  };
  return (
    <>
      <PageIntro eyebrow="Plan your treatment" title="Build a" italic="room">
        Choose a room shape, preview panel placement, and estimate coverage for your walls and
        ceiling.
      </PageIntro>
      <div className="ta-shell ta-room-workspace">
        <PanelCoverage
          key={reset}
          input={input}
          isStale={isStale}
          onInputChange={(value) => setDraft({ key, input: value })}
          onCalculate={calculate}
          onReset={() => {
            setDraft(null);
            setReset((value) => value + 1);
          }}
        />
        <RoomPlanner input={preview} />
      </div>
      <div className="ta-shell ta-coverage-links">
        <Link className="ta-text-link" to="/collections/$family" params={{ family: "absorption" }}>
          Explore Acoustic Panels
        </Link>
        <Link className="ta-text-link" to="/contact">
          Get Expert Advice
        </Link>
      </div>
    </>
  );
}
