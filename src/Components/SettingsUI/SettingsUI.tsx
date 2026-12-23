import { Badge, Button, IconButton, Panel } from "@/Components/ui";
import {
  fieldHelperClass,
  fieldLabelClass,
  getFieldClass,
} from "@/Components/ReusableComponents/formFieldStyles";
import {
  ClipboardEvent,
  KeyboardEvent,
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useId,
  useState,
} from "react";
import { FiX } from "react-icons/fi";

/** Lets `Field` name the control inside it. */
const FieldIdContext = createContext<string | undefined>(undefined);

/** A titled panel; `id` lets the section nav scroll to it. */
export const SettingsCard = ({
  id,
  title,
  description,
  action,
  children,
}: {
  id?: string;
  /** Kept for existing callers; section titles carry no icon. */
  icon?: ReactNode;
  title: string;
  description?: string;
  /** Right side of the header, e.g. a switch or status. */
  action?: ReactNode;
  children: ReactNode;
}) => (
  <Panel
    id={id}
    title={title}
    description={description}
    actions={action}
    className="scroll-mt-24"
  >
    <div className="space-y-4">{children}</div>
  </Panel>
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
}) => {
  const id = useId();
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className={fieldLabelClass}>
        {label}
      </label>
      <FieldIdContext.Provider value={id}>{children}</FieldIdContext.Provider>
      {hint && <div className={fieldHelperClass}>{hint}</div>}
    </div>
  );
};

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
}) => {
  const id = useContext(FieldIdContext);
  return (
    <div className="relative">
      {prefix && (
        <span className="pointer-events-none absolute inset-y-0 left-0 flex w-9 items-center justify-center text-sm text-gray-500">
          {prefix}
        </span>
      )}
      <input
        id={id}
        aria-label={id ? undefined : placeholder}
        type={type}
        value={value}
        min={min}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={getFieldClass(false, prefix ? "pr-3 pl-9" : "px-3")}
      />
    </div>
  );
};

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
}) => {
  const id = useContext(FieldIdContext);
  return (
    <textarea
      id={id}
      aria-label={id ? undefined : placeholder}
      value={value}
      rows={rows}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={getFieldClass(false, "resize-y px-3 py-2")}
    />
  );
};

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
    id={useContext(FieldIdContext)}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className={getFieldClass(false, "cursor-pointer px-2.5")}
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
  const id = useContext(FieldIdContext);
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
    <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-gray-300 bg-white px-1.5 py-1 transition-colors focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-600/15 hover:border-gray-400">
      {values.map((value, index) => (
        <span
          key={`${value}-${index}`}
          className="inline-flex max-w-full items-center gap-1 rounded bg-gray-100 py-0.5 pr-0.5 pl-2 text-xs text-gray-900"
        >
          <span className="truncate">{value}</span>
          <button
            type="button"
            aria-label={`Remove ${value}`}
            onClick={() => onChange(values.filter((_, i) => i !== index))}
            className="rounded p-1 text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-900"
          >
            <FiX className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        aria-label={id ? undefined : placeholder}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onBlur={() => draft.trim() && add(draft)}
        placeholder={values.length ? "" : placeholder}
        className="min-w-[120px] flex-1 border-0 bg-transparent px-1.5 py-0.5 text-sm outline-none placeholder:text-gray-400"
      />
    </div>
  );
};

/** "+ Add …" button used under lists. */
export const AddButton = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) => (
  <Button size="sm" onClick={onClick}>
    {children}
  </Button>
);

/** Square icon button for removing a row. */
export const RemoveButton = ({
  onClick,
  label = "Remove",
}: {
  onClick: () => void;
  label?: string;
}) => (
  <IconButton label={label} tone="danger" size="md" onClick={onClick}>
    <FiX className="size-4" />
  </IconButton>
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
    <div className="sticky -top-4 z-20 -mx-4 mb-4 border-b border-line bg-canvas px-4 py-3 lg:-top-6 lg:-mx-6 lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-gray-900">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs text-gray-500">{description}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span role="status" className="mr-1 text-xs">
            {isDirty ? (
              <Badge tone="warning" dot>
                Unsaved changes
              </Badge>
            ) : (
              <span className="text-gray-500">All changes saved</span>
            )}
          </span>
          <Button onClick={onDiscard} disabled={!isDirty || isSaving}>
            Discard
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={!isDirty}
            loading={isSaving}
          >
            {isSaving ? "Saving…" : "Save changes"}
          </Button>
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
    <nav
      aria-label="On this page"
      className="sticky top-24 hidden self-start border-l border-line lg:block"
    >
      {sections.map((section) => {
        const active = activeId === section.id;
        return (
          <button
            key={section.id}
            type="button"
            aria-current={active ? "true" : undefined}
            onClick={() => {
              setActiveId(section.id);
              document
                .getElementById(section.id)
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className={`-ml-px block w-full border-l-2 px-3 py-1.5 text-left text-sm transition-colors ${
              active
                ? "border-brand-600 font-medium text-brand-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            {section.label}
          </button>
        );
      })}
    </nav>
  );
};
