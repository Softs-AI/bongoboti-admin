import { OfferSchedule } from "@/services/offerSettingsApis";

/** Offers run on Bangladesh time; it has no daylight saving. */
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

export const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const DEFAULT_SCHEDULE: OfferSchedule = {
  mode: "always",
  startAt: null,
  endAt: null,
  weekDays: [],
  startTime: "00:00",
  endTime: "23:59",
};

/** ISO instant → `datetime-local` value in Bangladesh time. */
export const toDhakaInput = (iso?: string | null) =>
  iso
    ? new Date(new Date(iso).getTime() + DHAKA_OFFSET_MS)
        .toISOString()
        .slice(0, 16)
    : "";

/** `datetime-local` value read as Bangladesh time → ISO instant. */
export const fromDhakaInput = (value: string) =>
  value ? new Date(`${value}:00+06:00`).toISOString() : null;

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

/** Same rules as the backend's Utils/offerUtils.ts isScheduleActive. */
export const isScheduleActive = (schedule: OfferSchedule, now = new Date()) => {
  if (schedule.mode === "dateRange") {
    if (schedule.startAt && now < new Date(schedule.startAt)) return false;
    if (schedule.endAt && now > new Date(schedule.endAt)) return false;
    return true;
  }
  if (schedule.mode === "weekly") {
    const dhakaNow = new Date(now.getTime() + DHAKA_OFFSET_MS);
    if (!schedule.weekDays.includes(dhakaNow.getUTCDay())) return false;
    const nowMinutes = dhakaNow.getUTCHours() * 60 + dhakaNow.getUTCMinutes();
    // Ends at the end time; "23:59" means the end of the day.
    const end = toMinutes(schedule.endTime);
    return (
      nowMinutes >= toMinutes(schedule.startTime) &&
      (end >= 23 * 60 + 59 || nowMinutes < end)
    );
  }
  return true;
};

/** One-line description of when the offer runs. */
export const describeSchedule = (schedule: OfferSchedule) => {
  if (schedule.mode === "dateRange") {
    const format = (iso?: string | null) =>
      iso ? toDhakaInput(iso).replace("T", " ") : "…";
    return `From ${format(schedule.startAt)} to ${format(schedule.endAt)}`;
  }
  if (schedule.mode === "weekly") {
    const days = [...schedule.weekDays]
      .sort()
      .map((day) => WEEK_DAYS[day])
      .join(", ");
    return `Every ${days || "–"}, ${schedule.startTime}–${schedule.endTime}`;
  }
  return "Always, while switched on";
};
