import {
  Checkbox,
  DateTimeField,
  Field,
  Segmented,
  TextField,
} from "@/Components/ui";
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
    <div className="space-y-4 border-t border-line pt-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h3 className="text-xs font-medium text-gray-700">Schedule</h3>
          <p className="mt-0.5 text-xs text-gray-500">
            {describeSchedule(schedule)}. Bangladesh time.
          </p>
        </div>
        <Segmented
          label="When this offer runs"
          value={schedule.mode}
          options={MODES}
          onChange={(mode) => update({ mode })}
        />
      </div>

      {schedule.mode === "dateRange" ? (
        <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
          <DateTimeField
            clearable
            label="Starts"
            value={toDhakaInput(schedule.startAt)}
            onChange={(value) => update({ startAt: fromDhakaInput(value) })}
          />
          <DateTimeField
            clearable
            label="Ends"
            value={toDhakaInput(schedule.endAt)}
            onChange={(value) => update({ endAt: fromDhakaInput(value) })}
          />
        </div>
      ) : null}

      {schedule.mode === "weekly" ? (
        <>
          <Field group label="Days">
            <div className="flex flex-wrap gap-x-5 gap-y-2.5">
              {WEEK_DAYS.map((label, day) => (
                <Checkbox
                  key={label}
                  label={label}
                  checked={schedule.weekDays.includes(day)}
                  onChange={() => toggleDay(day)}
                />
              ))}
            </div>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <TextField
              label="From"
              type="time"
              value={schedule.startTime}
              onChange={(event) => update({ startTime: event.target.value })}
            />
            <TextField
              label="To"
              type="time"
              value={schedule.endTime}
              onChange={(event) => update({ endTime: event.target.value })}
            />
          </div>
        </>
      ) : null}
    </div>
  );
};

export default OfferScheduleEditor;
