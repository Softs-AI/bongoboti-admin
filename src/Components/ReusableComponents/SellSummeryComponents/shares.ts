import { RankedItem } from "@/Components/ui/charts";

const named = (name?: string) =>
  !name || name === "not-found" ? "Unknown" : name;

/** API groups (status, source, customer type) as rows for `RankedBars`. */
export const toShares = <T>(
  entries: T[] | undefined,
  name: (entry: T) => string,
  value: (entry: T) => number,
): RankedItem[] =>
  (entries ?? []).map((entry) => ({
    name: named(name(entry)),
    value: value(entry) ?? 0,
  }));
