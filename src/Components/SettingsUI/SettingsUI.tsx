import {
  ClipboardEvent,
  KeyboardEvent,
  ReactNode,
  useEffect,
  useState,
} from "react";
import { FiRotateCcw, FiSave, FiX } from "react-icons/fi";

/** Shared field styling: quiet at rest, brand ring on focus. */
const inputBase =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/15 disabled:bg-slate-50";

/** A titled white card; `id` lets the section nav scroll to it. */
export const SettingsCard = ({
  id,
  icon,
  title,
  description,
  action,
  children,
}: {
  id?: string;
  icon?: ReactNode;
  title: string;
  description?: string;
  /** Right side of the header, e.g. a switch or status. */
  action?: ReactNode;
  children: ReactNode;
}) => (
  <section
    id={id}
    className="scroll-mt-20 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
  >
    <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
      <div className="flex min-w-0 items-start gap-3">
        {icon && (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#8a1538]/10 text-[#8a1538]">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-slate-900">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs text-slate-500">{description}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
    <div className="space-y-5 p-5">{children}</div>
  </section>
);

/** Label + control + optional hint, stacked. */
export const Field = ({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <div className={`min-w-0 ${className}`}>
    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
      {label}
    </label>
    {children}
    {hint && <div className="mt-1 text-[11px] text-slate-500">{hint}</div>}
  </div>
);

/** Text/number input with an optional leading icon or text (e.g. ৳). */
export const TextInput = ({
  value,
  onChange,
  prefix,
  type = "text",
  placeholder,
  min,
  maxLength,
}: {
  value: string | number;
  onChange: (value: string) => void;
  prefix?: ReactNode;
  type?: "text" | "number" | "url" | "email" | "tel";
  placeholder?: string;
  min?: number;
  maxLength?: number;
}) => (
  <div className="relative">
    {prefix && (
      <span className="pointer-events-none absolute inset-y-0 left-0 flex w-9 items-center justify-center text-sm text-slate-400">
        {prefix}
      </span>
    )}
    <input
      type={type}
      value={value}
      min={min}
      maxLength={maxLength}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={`${inputBase} ${prefix ? "pl-9" : ""}`}
    />
  </div>
);

export const TextArea = ({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) => (
  <textarea
    value={value}
    rows={rows}
    placeholder={placeholder}
    onChange={(e) => onChange(e.target.value)}
    className={`${inputBase} resize-y`}
  />
);

export const SelectInput = ({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className={inputBase}
  >
    {options.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    ))}
  </select>
);

/**
 * Values as removable chips. Enter or comma adds; pasting a comma-separated
 * list adds each item; Backspace on an empty input removes the last chip.
 */
export const TagInput = ({
  values,
  onChange,
  placeholder = "Type and press Enter",
}: {
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
}) => {
  const [draft, setDraft] = useState("");

  const add = (raw: string) => {
    const incoming = raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    const next = [...values];
    for (const item of incoming) {
      if (!next.includes(item)) next.push(item);
    }
    if (next.length !== values.length) onChange(next);
    setDraft("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(draft);
    } else if (e.key === "Backspace" && !draft && values.length) {
      onChange(values.slice(0, -1));
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text");
    if (text.includes(",")) {
      e.preventDefault();
      add(text);
    }
  };

  return (
    <div className="flex min-h-[42px] flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1.5 shadow-sm transition focus-within:border-[#8a1538] focus-within:ring-2 focus-within:ring-[#8a1538]/15">
      {values.map((value, index) => (
        <span
          key={`${value}-${index}`}
          className="inline-flex max-w-full items-center gap-1 rounded-md bg-slate-100 py-0.5 pl-2 pr-1 text-xs font-medium text-slate-700"
        >
          <span className="truncate">{value}</span>
          <button
            type="button"
            aria-label={`Remove ${value}`}
            onClick={() => onChange(values.filter((_, i) => i !== index))}
            className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
          >
            <FiX className="size-3" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onBlur={() => draft.trim() && add(draft)}
        placeholder={values.length ? "" : placeholder}
        className="min-w-[120px] flex-1 border-0 bg-transparent px-1 py-1 text-sm outline-none placeholder:text-slate-400"
      />
    </div>
  );
};

/** Dashed "+ Add …" button used under lists. */
export const AddButton = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-[#8a1538] hover:bg-[#8a1538]/5 hover:text-[#8a1538]"
  >
    {children}
  </button>
);

/** Square icon button for removing a row. */
export const RemoveButton = ({
  onClick,
  label = "Remove",
}: {
  onClick: () => void;
  label?: string;
}) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onClick}
    className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
  >
    <FiX />
  </button>
);

/**
 * Sticky bar at the top of a settings form: title, unsaved-changes state,
 * Discard and Save. Also warns before leaving the page with unsaved changes.
 */
export const SaveBar = ({
  title,
  description,
  isDirty,
  isSaving,
  onDiscard,
}: {
  title: string;
  description?: string;
  isDirty: boolean;
  isSaving: boolean;
  onDiscard: () => void;
}) => {
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  return (
    <div className="sticky top-0 z-20 -mx-2 mb-4 border-b border-slate-200 bg-white/85 px-4 py-3 backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">{title}</h2>
            {isDirty ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
                <span className="size-1.5 rounded-full bg-amber-500" />
                Unsaved changes
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                All saved
              </span>
            )}
          </div>
          {description && (
            <p className="mt-0.5 text-xs text-slate-500">{description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDiscard}
            disabled={!isDirty || isSaving}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiRotateCcw className="size-3.5" /> Discard
          </button>
          <button
            type="submit"
            disabled={!isDirty || isSaving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#8a1538] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#871834] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiSave className="size-3.5" />
            {isSaving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Sticky list of a page's sections. Highlights the section in view and
 * scrolls to one on click.
 */
export const SectionNav = ({
  sections,
}: {
  sections: { id: string; label: string; icon: ReactNode }[];
}) => {
  const [activeId, setActiveId] = useState(sections[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActiveId(visible.target.id);
      },
      // A section counts as current once it reaches the upper third.
      { rootMargin: "-20% 0px -70% 0px" },
    );
    for (const { id } of sections) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav className="sticky top-24 hidden space-y-0.5 lg:block">
      <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        On this page
      </p>
      {sections.map((section) => (
        <button
          key={section.id}
          type="button"
          onClick={() => {
            setActiveId(section.id);
            document
              .getElementById(section.id)
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
          className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition ${
            activeId === section.id
              ? "bg-[#8a1538]/10 font-semibold text-[#8a1538]"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <span className="text-base">{section.icon}</span>
          {section.label}
        </button>
      ))}
    </nav>
  );
};
