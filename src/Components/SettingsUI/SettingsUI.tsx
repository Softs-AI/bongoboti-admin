import {
  Button,
  EmptyState,
  ErrorState,
  FieldProps,
  IconButton,
  PageHeader,
  Panel,
  Skeleton,
  TextField,
} from "@/Components/ui";
import {
  ClipboardEvent,
  KeyboardEvent,
  ReactNode,
  useEffect,
  useState,
} from "react";
import { FiPlus, FiX } from "react-icons/fi";

/** One settings topic; `id` lets the section nav scroll to it. */
export const SettingsCard = ({
  id,
  title,
  description,
  action,
  children,
}: {
  id?: string;
  title: string;
  description?: string;
  /** Right side of the header, e.g. a switch or status. */
  action?: ReactNode;
  children: ReactNode;
}) => (
  <Panel id={id} title={title} description={description} actions={action}>
    <div className="space-y-5">{children}</div>
  </Panel>
);

/**
 * Values as removable chips. Enter or comma adds; pasting a comma-separated
 * list adds each item; Backspace on an empty input removes the last chip.
 */
export const TagField = ({
  values,
  onChange,
  placeholder = "Type and press Enter",
  ...field
}: FieldProps & {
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

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      add(draft);
    } else if (event.key === "Backspace" && !draft && values.length) {
      onChange(values.slice(0, -1));
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData("text");
    if (text.includes(",")) {
      event.preventDefault();
      add(text);
    }
  };

  return (
    <div className={field.className}>
      <TextField
        {...field}
        className=""
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onBlur={() => draft.trim() && add(draft)}
        placeholder={placeholder}
      />
      {values.length ? (
        <ul className="m-0 mt-2 flex list-none flex-wrap gap-1.5">
          {values.map((value, index) => (
            <li
              key={`${value}-${index}`}
              className="m-0 inline-flex h-7 max-w-full items-center rounded-md bg-gray-100 pr-0.5 pl-2.5 text-xs text-gray-900"
            >
              <span className="truncate" title={value}>
                {value}
              </span>
              <IconButton
                label={`Remove ${value}`}
                className="size-6!"
                onClick={() => onChange(values.filter((_, i) => i !== index))}
              >
                <FiX aria-hidden className="size-3" />
              </IconButton>
            </li>
          ))}
        </ul>
      ) : null}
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
  <Button size="sm" icon={<FiPlus aria-hidden />} onClick={onClick}>
    {children}
  </Button>
);

/** Icon button for removing a row from a list. */
export const RemoveButton = ({
  onClick,
  label = "Remove",
}: {
  onClick: () => void;
  label?: string;
}) => (
  <IconButton label={label} tone="danger" size="md" onClick={onClick}>
    <FiX aria-hidden className="size-4" />
  </IconButton>
);

/**
 * Discard and Save, floating at the bottom of the view once something changed.
 * Also warns before the tab is closed with unsaved changes. Place it last in
 * the form.
 */
export const SaveBar = ({
  isDirty,
  isSaving,
  onDiscard,
}: {
  isDirty: boolean;
  isSaving: boolean;
  onDiscard: () => void;
}) => {
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  if (!isDirty && !isSaving) return null;

  return (
    <div className="pointer-events-none sticky bottom-0 z-20 mt-5 flex justify-center">
      <div className="pointer-events-auto flex w-full max-w-xl items-center justify-between gap-3 rounded-lg bg-surface py-2 pr-2 pl-4 shadow-popover">
        <p
          role="status"
          className="flex min-w-0 items-center gap-2 text-ui font-medium text-gray-900"
        >
          <span
            aria-hidden
            className="size-1.5 shrink-0 rounded-full bg-amber-500"
          />
          <span className="truncate">Unsaved changes</span>
        </p>
        <div className="flex shrink-0 gap-2">
          <Button variant="ghost" onClick={onDiscard} disabled={isSaving}>
            Discard
          </Button>
          <Button type="submit" variant="primary" loading={isSaving}>
            Save changes
          </Button>
        </div>
      </div>
    </div>
  );
};

/**
 * A record's page before there is a record: keeps the title,
 * with a skeleton while it loads or the error once it failed.
 */
export const RecordPageState = ({
  title,
  error,
  onRetry,
  className = "",
}: {
  title: string;
  /** Why there is no record; without `onRetry` it is missing for good. */
  error?: string;
  onRetry?: () => void;
  /** Width of the page it stands in for. */
  className?: string;
}) => (
  <div className={className}>
    <PageHeader title={title} />
    {error ? (
      <Panel>
        {onRetry ? (
          <ErrorState message={error} onRetry={onRetry} />
        ) : (
          <EmptyState title={error} />
        )}
      </Panel>
    ) : (
      <div
        role="status"
        aria-label="Loading"
        className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]"
      >
        {[6, 4].map((rows) => (
          <Panel key={rows} className="self-start">
            <Skeleton className="mb-6 h-4 w-32" />
            <div className="space-y-5">
              {Array.from({ length: rows }, (_, index) => (
                <div key={index}>
                  <Skeleton className="mb-2 h-3 w-20" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ))}
            </div>
          </Panel>
        ))}
      </div>
    )}
  </div>
);

/** Width of a form page; the matching `RecordPageState` takes it too. */
export const FORM_PAGE_CLASS = "mx-auto w-full max-w-6xl";

/**
 * Sticky list of a page's sections. Highlights the section in view and
 * scrolls to one on click.
 */
export const SectionNav = ({
  sections,
}: {
  sections: readonly { id: string; label: string; icon?: ReactNode }[];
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
      className="sticky top-0 hidden self-start lg:block"
    >
      {sections.map((section) => {
        const active = activeId === section.id;
        return (
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={active ? "true" : undefined}
            onClick={(event) => {
              event.preventDefault();
              setActiveId(section.id);
              document
                .getElementById(section.id)
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className={`flex min-h-8 w-full items-center rounded-md px-2.5 py-1.5 text-ui transition-colors duration-150 ${
              active
                ? "bg-brand-50 font-medium text-brand-700"
                : "text-gray-600 hover:bg-gray-200/50 hover:text-gray-900"
            }`}
          >
            {section.label}
          </a>
        );
      })}
    </nav>
  );
};
