import type { FormEvent } from "react";
import { Link } from "@tanstack/react-router";

import {
  dimensions,
  estimateCoverage,
  panels,
  readCoverageInput,
  type CoverageInput,
} from "@/lib/panel-coverage";

import { roomShapes } from "@/lib/room-layout";

const format = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export function PanelCoverage({
  input,
  onInputChange,
  onCalculate,
  onReset,
  isStale = false,
}: {
  input: CoverageInput;
  onInputChange: (input: CoverageInput) => void;
  onCalculate: (input: CoverageInput) => void;
  onReset: () => void;
  isStale?: boolean;
}) {
  const readForm = (event: FormEvent<HTMLFormElement>) =>
    readCoverageInput(Object.fromEntries(new FormData(event.currentTarget)));

  const result = input.calculate ? estimateCoverage(input) : null;
  const areaFactor = input.unit === "m" ? 1 : 1 / 0.3048 ** 2;
  const areaUnit = input.unit === "m" ? "m²" : "ft²";

  return (
    <section className="ta-coverage" aria-labelledby="coverage-heading">
      <form
        className="ta-coverage-form"
        action="/build-a-room"
        method="get"
        key={JSON.stringify(input)}
        onChange={(event) => onInputChange(readForm(event))}
        onSubmit={(event) => {
          event.preventDefault();
          onCalculate(readForm(event));
        }}
      >
        <h2 id="coverage-heading">Panel coverage estimator</h2>
        <input type="hidden" name="calculate" value="1" />
        <div className="ta-coverage-settings">
          <label>
            Room shape
            <select
              name="shape"
              defaultValue={Object.hasOwn(roomShapes, input.shape) ? input.shape : ""}
              required
            >
              <option value="" disabled>
                Choose a room shape
              </option>
              {Object.entries(roomShapes).map(([value, shape]) => (
                <option key={value} value={value}>
                  {shape.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Room units
            <select name="unit" defaultValue={input.unit === "m" ? "m" : "ft"}>
              <option value="ft">Feet (ft)</option>
              <option value="m">Metres (m)</option>
            </select>
          </label>
        </div>
        <fieldset className="ta-coverage-fieldset">
          <legend>Room dimensions</legend>
          <div className="ta-coverage-dimensions">
            {dimensions.map((name) => (
              <label key={name}>
                {name[0]!.toUpperCase() + name.slice(1)}
                <input
                  type="number"
                  step="any"
                  min={0}
                  inputMode="decimal"
                  name={name}
                  defaultValue={input[name]}
                  required
                />
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="ta-coverage-fieldset ta-coverage-panel-settings">
          <legend>Panel coverage</legend>
          <label>
            Panel face size
            <select
              name="panel"
              defaultValue={Object.hasOwn(panels, input.panel) ? input.panel : ""}
              required
            >
              <option value="" disabled>
                Choose a panel size
              </option>
              {Object.entries(panels).map(([value, panel]) => (
                <option key={value} value={value}>
                  {panel.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Coverage target (%)
            <input
              type="number"
              step="any"
              min={0}
              max={100}
              inputMode="decimal"
              name="coverage"
              defaultValue={input.coverage}
              required
            />
          </label>
        </fieldset>
        <div className="ta-coverage-actions">
          <button type="submit" className="ta-button">
            Calculate panel count
          </button>
          <Link className="ta-text-link" to="/build-a-room" search={{}} onClick={onReset}>
            Reset
          </Link>
        </div>
      </form>
      <div
        className="ta-coverage-result"
        aria-live="polite"
        data-stale={isStale}
        data-has-estimate={Boolean(result)}
      >
        <h2>Estimated coverage</h2>
        {result ? (
          <>
            {isStale && (
              <p className="ta-coverage-stale">
                Previous estimate. Calculate again to update the count.
              </p>
            )}
            <output key={JSON.stringify(input)}>
              <strong>{format.format(result.count)}</strong>{" "}
              {result.count === 1 ? "panel" : "panels"}
            </output>
            <dl>
              <div>
                <dt>Surface area</dt>
                <dd>
                  {format.format(result.surface * areaFactor)} {areaUnit}
                </dd>
              </div>
              <div>
                <dt>Target area ({input.coverage}%)</dt>
                <dd>
                  {format.format(result.area * areaFactor)} {areaUnit}
                </dd>
              </div>
              <div>
                <dt>Panel face</dt>
                <dd>{result.panel.label}</dd>
              </div>
            </dl>
          </>
        ) : input.calculate ? (
          <p role="alert" className="ta-coverage-error">
            Enter positive room dimensions, select an available room shape and panel size, and enter
            a coverage target greater than 0% and up to 100%.
          </p>
        ) : (
          <p>
            Enter your room dimensions and choose a panel face size to estimate how many panels
            you’ll need.
          </p>
        )}
        <p>
          The estimate uses all walls and the ceiling of the selected shape, including any door and
          window area. Counts round up to whole panels. Acoustic performance requires a room
          assessment.
        </p>
      </div>
    </section>
  );
}
