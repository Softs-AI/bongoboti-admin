import {
  Button,
  EmptyState,
  ErrorState,
  FieldProps,
  FormSection,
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
  useRef,
  useState,
} from "react";
import { FiPlus, FiX } from "react-icons/fi";

/** One settings topic; `id` lets the section nav scroll to it. */
export const SettingsCard = ({
  action,
  ...section
}: {
  id?: string;
  icon?: ReactNode;
  title: string;
  description?: string;
  /** Right side of the header, e.g. a switch or status. */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) => <FormSection aside={action} {...section} />;

type NavSection = { id: string; label: string; icon?: ReactNode };

/**
 * Topics beside their nav. From xl the nav is a sticky card on the left; below
 * that it is a row that scrolls sideways and stays at the top.
 */
export const SettingsLayout = ({
  sections,
  asides,
  children,
}: {
  sections: readonly NavSection[];
  asides?: Record<string, ReactNode>;
  children: ReactNode;
}) => (
  <div className="grid grid-cols-1 gap-5 xl:grid-cols-[15rem_minmax(0,1fr)] xl:items-start">
    <div className="sticky -top-4 z-20 -mx-4 min-w-0 border-b border-line bg-canvas px-4 py-2 lg:-top-6 lg:-mx-6 lg:px-6 xl:top-0 xl:z-auto xl:mx-0 xl:rounded-lg xl:border xl:bg-surface xl:p-2 xl:shadow-panel">
      <SectionNav sections={sections} asides={asides} />
    </div>
    <div className="flex min-w-0 flex-col gap-5 max-xl:[&_section]:scroll-mt-16">
      {children}
    </div>
  </div>
);

/** Stands in for `SettingsLayout` while the settings load. */
export const SettingsSkeleton = () => (
  <div
    role="status"
    aria-label="Loading"
    className="grid grid-cols-1 gap-5 xl:grid-cols-[15rem_minmax(0,1fr)]"
  >
    <Skeleton className="h-10 w-full xl:h-80" />
    <div className="flex flex-col gap-5">
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton key={index} className="h-64 w-full" />
      ))}
    </div>
  </div>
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
  <Button
    size="sm"
    icon={<FiPlus aria-hidden />}
    className="self-start"
    onClick={onClick}
  >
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
}: {
  title: string;
  /** Why there is no record; without `onRetry` it is missing for good. */
  error?: string;
  onRetry?: () => void;
}) => (
  <div>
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

/**
 * A page's sections: a list from xl, a row that scrolls sideways below. Highlights the section in view and
 * scrolls to one on click.
 */
export const SectionNav = ({
  sections,
  asides,
}: {
  sections: readonly NavSection[];
  /** Right side of a row by section id, e.g. what is still missing. */
  asides?: Record<string, ReactNode>;
}) => {
  const navRef = useRef<HTMLElement>(null);
  // The clicked section stays current until the user scrolls: a short one, or the
  // last, may never reach the upper third.
  const pinned = useRef(false);
  const [activeId, setActiveId] = useState(sections[0]?.id);

  useEffect(() => {
    const unpin = () => {
      pinned.current = false;
    };
    const events = ["wheel", "touchmove", "keydown", "pointerdown"] as const;
    for (const name of events)
      window.addEventListener(name, unpin, { passive: true });
    return () => {
      for (const name of events) window.removeEventListener(name, unpin);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (pinned.current) return;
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

  // Keeps the current section in view in the row. Only the row may scroll.
  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector<HTMLElement>("[aria-current]");
    if (!nav || !link) return;
    const offset =
      link.getBoundingClientRect().left - nav.getBoundingClientRect().left;
    nav.scrollTo({ left: nav.scrollLeft + offset - 24, behavior: "smooth" });
  }, [activeId]);

  return (
    <nav
      ref={navRef}
      aria-label="On this page"
      className="flex gap-1 overflow-x-auto [scrollbar-width:none] xl:block"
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
              pinned.current = true;
              setActiveId(section.id);
              document
                .getElementById(section.id)
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className={`flex min-h-8 items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-ui transition-colors duration-150 shrink-0 whitespace-nowrap max-sm:min-h-10 ${
              active
                ? "bg-brand-50 font-medium text-brand-700"
                : "text-gray-600 hover:bg-gray-200/50 hover:text-gray-900"
            }`}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              {section.icon ? (
                <span
                  aria-hidden
                  className={`shrink-0 [&_svg]:size-4 ${
                    active ? "text-brand-600" : "text-gray-500"
                  }`}
                >
                  {section.icon}
                </span>
              ) : null}
              {section.label}
            </span>
            {asides?.[section.id]}
          </a>
        );
      })}
    </nav>
  );
};
