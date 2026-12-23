import { getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";
import { Segmented } from "@/Components/ui";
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

const inputClass = getFieldClass(false, "mt-1.5 px-3");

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
    <div className="space-y-3 border-t border-line pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-gray-700">Schedule</span>
        <Segmented
          label="When this offer runs"
          value={schedule.mode}
          options={MODES}
          onChange={(mode) => update({ mode })}
        />
      </div>

      {schedule.mode === "dateRange" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium text-gray-700">
            Starts
            <input
              type="datetime-local"
              className={inputClass}
              value={toDhakaInput(schedule.startAt)}
              onChange={(e) => update({ startAt: fromDhakaInput(e.target.value) })}
            />
          </label>
          <label className="text-xs font-medium text-gray-700">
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
                aria-pressed={schedule.weekDays.includes(day)}
                onClick={() => toggleDay(day)}
                className={`h-8 min-w-11 rounded-md border px-2 text-xs font-medium transition-colors ${
                  schedule.weekDays.includes(day)
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-medium text-gray-700">
              From
              <input
                type="time"
                className={inputClass}
                value={schedule.startTime}
                onChange={(e) => update({ startTime: e.target.value })}
              />
            </label>
            <label className="text-xs font-medium text-gray-700">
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

      <p className="text-xs text-gray-500">
        {describeSchedule(schedule)} · Bangladesh time
      </p>
    </div>
  );
};

export default OfferScheduleEditor;
