import { useEffect, useMemo, useRef, useState } from "react";
import type { SelectOption } from "./SelectField";

const SEARCH_DELAY = 250;

/** Query, matches and remembered labels for the searchable selects. */
export const useOptionSearch = (
  options: readonly SelectOption[],
  onSearch?: (query: string) => void,
) => {
  const [query, setQuery] = useState("");
  const timer = useRef<number>(undefined);
  // Search results can leave out the chosen option; its label must stay.
  const labels = useRef(new Map<string, string>());
  options.forEach((option) => labels.current.set(option.value, option.label));

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const search = (next: string) => {
    if (next === query) return;
    setQuery(next);
    if (!onSearch) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onSearch(next.trim()), SEARCH_DELAY);
  };

  const matches = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text || onSearch) return options;
    return options.filter((option) =>
      `${option.label} ${option.description ?? ""}`.toLowerCase().includes(text),
    );
  }, [options, query, onSearch]);

  return {
    query,
    search,
    matches,
    labelOf: (value: string) => labels.current.get(value),
  };
};
