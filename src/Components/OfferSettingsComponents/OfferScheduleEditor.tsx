import { OfferSchedule, OfferScheduleMode } from "@/services/offerSettingsApis";
import {
  WEEK_DAYS,
  describeSchedule,
  fromDhakaInput,
  toDhakaInput,
} from "./offerScheduleUtils";

const MODES: { value: OfferScheduleMode; label: string }[] = [
  { value: "always", label: "Always" },
  { value: "dateRange", label: "Date range" },
  { value: "weekly", label: "Weekly" },
];

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm outline-none transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/15";

interface Props {
  schedule: OfferSchedule;
  onChange: (schedule: OfferSchedule) => void;
}

/** When an offer runs: always, between two dates, or on chosen weekdays. */
const OfferScheduleEditor = ({ schedule, onChange }: Props) => {
  const update = (patch: Partial<OfferSchedule>) =>
    onChange({ ...schedule, ...patch });

  const toggleDay = (day: number) =>
    update({
      weekDays: schedule.weekDays.includes(day)
        ? schedule.weekDays.filter((d) => d !== day)
        : [...schedule.weekDays, day],
    });

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Schedule
        </span>
        <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5">
          {MODES.map((mode) => (
            <button
              key={mode.value}
              type="button"
              onClick={() => update({ mode: mode.value })}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                schedule.mode === mode.value
                  ? "bg-white text-[#8a1538] shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {schedule.mode === "dateRange" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-700">
            Starts
            <input
              type="datetime-local"
              className={inputClass}
              value={toDhakaInput(schedule.startAt)}
              onChange={(e) => update({ startAt: fromDhakaInput(e.target.value) })}
            />
          </label>
          <label className="text-xs font-semibold text-slate-700">
            Ends
            <input
              type="datetime-local"
              className={inputClass}
              value={toDhakaInput(schedule.endAt)}
              onChange={(e) => update({ endAt: fromDhakaInput(e.target.value) })}
            />
          </label>
        </div>
      )}

      {schedule.mode === "weekly" && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1">
            {WEEK_DAYS.map((label, day) => (
              <button
                key={label}
                type="button"
                onClick={() => toggleDay(day)}
                className={`h-8 min-w-[44px] rounded-lg border px-2 text-xs font-semibold transition ${
                  schedule.weekDays.includes(day)
                    ? "border-[#8a1538] bg-[#8a1538] text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold text-slate-700">
              From
              <input
                type="time"
                className={inputClass}
                value={schedule.startTime}
                onChange={(e) => update({ startTime: e.target.value })}
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              To
              <input
                type="time"
                className={inputClass}
                value={schedule.endTime}
                onChange={(e) => update({ endTime: e.target.value })}
              />
            </label>
          </div>
        </div>
      )}

      <p className="text-[11px] text-slate-500">
        {describeSchedule(schedule)} · Bangladesh time
      </p>
    </div>
  );
};

export default OfferScheduleEditor;
