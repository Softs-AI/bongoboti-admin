import { Badge, DescriptionList } from "@/Components/ui";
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
  <li className="m-0 grid gap-x-6 gap-y-3 px-5 py-4 lg:grid-cols-[15rem_minmax(0,1fr)]">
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
    <DescriptionList
      className="grid-cols-2 sm:grid-cols-3 xl:grid-cols-6"
      items={readings.map((reading) => ({
        key: reading.label,
        label: reading.label,
        value:
          reading.value === undefined ||
          reading.value === null ||
          reading.value === "" ? undefined : (
            <span
              className={`tabular-nums ${reading.alert ? "font-medium text-red-700" : ""}`}
            >
              {reading.value}
            </span>
          ),
      }))}
    />
  </li>
);
