import { Badge } from "@/Components/ui";
import { ComponentState } from "@/Types/systemHealthTypes";
import { ReactNode } from "react";
import { STATE_TONES } from "./systemHealthHelpers";

export const StateBadge = ({ state }: { state: ComponentState }) => {
  const { tone, label } = STATE_TONES[state] ?? STATE_TONES.unknown;
  return (
    <Badge tone={tone} dot>
      {label}
    </Badge>
  );
};

/** One monitored component: state first, then its note and readings. */
export const ServiceRow = ({
  name,
  state,
  note,
  readings,
}: {
  name: string;
  state: ComponentState;
  note?: string;
  readings: { label: string; value: ReactNode; alert?: boolean }[];
}) => (
  <li className="m-0 grid gap-x-6 gap-y-3 px-4 py-3.5 lg:grid-cols-[240px_minmax(0,1fr)]">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-medium text-gray-900">{name}</h3>
        <StateBadge state={state} />
      </div>
      <p
        className={`mt-1 text-xs ${
          state === "down"
            ? "text-red-700"
            : state === "degraded"
              ? "text-amber-800"
              : "text-gray-500"
        }`}
      >
        {note || "No report yet"}
      </p>
    </div>
    <dl className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3 xl:grid-cols-6">
      {readings.map((reading) => (
        <div key={reading.label} className="min-w-0">
          <dt className="text-xs text-gray-500">{reading.label}</dt>
          <dd
            className={`text-sm break-words tabular-nums ${
              reading.alert ? "font-medium text-red-700" : "text-gray-900"
            }`}
          >
            {reading.value === undefined ||
            reading.value === null ||
            reading.value === ""
              ? "–"
              : reading.value}
          </dd>
        </div>
      ))}
    </dl>
  </li>
);
