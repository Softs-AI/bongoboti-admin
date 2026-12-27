import { Button, confirmDialog, Dialog, ErrorState, Skeleton, Tabs } from "@/Components/ui";
import { ASSISTANT_PERSONAL_KEY, useAssistantPersonal } from "@/hooks/useAssistantSettings";
import { saveAssistantPersonal, type AssistantPreferences } from "@/services/assistantServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import type { IconType } from "react-icons";
import { FiActivity, FiBookmark, FiCpu, FiKey, FiSliders } from "react-icons/fi";
import KeySection from "./settings/KeySection";
import MemorySection from "./settings/MemorySection";
import ModelSection from "./settings/ModelSection";
import PersonalSection from "./settings/PersonalSection";
import { errorText } from "./settings/errorText";
import UsageSection from "./settings/UsageSection";

export type SettingsSection = "usage" | "model" | "key" | "personal" | "memory";

interface Entry {
  value: SettingsSection;
  label: string;
  icon: IconType;
}

const SHOP: Entry[] = [
  { value: "usage", label: "Usage", icon: FiActivity },
  { value: "model", label: "Model", icon: FiCpu },
  { value: "key", label: "API key", icon: FiKey },
];
const PERSONAL: Entry[] = [
  { value: "personal", label: "Personalization", icon: FiSliders },
  { value: "memory", label: "Memory", icon: FiBookmark },
];

/** A little longer than the window takes to appear. */
const OPENING_MS = 220;

const toStarters = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 6);

/** Every Advance AI setting in one window. Usage, model and key are for super admins. */
const AssistantSettingsDialog = ({
  isSuperAdmin,
  initialSection,
  onClose,
}: {
  isSuperAdmin: boolean;
  initialSection: SettingsSection;
  onClose: () => void;
}) => {
  const queryClient = useQueryClient();
  const [section, setSection] = useState(initialSection);
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setOpened(true), OPENING_MS);
    return () => clearTimeout(timer);
  }, []);
  const personalQuery = useAssistantPersonal();
  const personal = personalQuery.data;
  /** Unsaved changes in Personalization. Kept here so another section can be opened meanwhile. */
  const [changes, setChanges] = useState<Partial<AssistantPreferences>>({});
  const [startersText, setStartersText] = useState<string | null>(null);

  const saved = personal?.preferences;
  const draft = saved
    ? { ...saved, ...changes, ...(startersText !== null ? { starters: toStarters(startersText) } : {}) }
    : undefined;
  const dirty = Boolean(saved) && JSON.stringify(draft) !== JSON.stringify(saved);

  const discard = () => {
    setChanges({});
    setStartersText(null);
  };

  const save = useMutation({
    mutationFn: saveAssistantPersonal,
    onSuccess: (next) => {
      queryClient.setQueryData(ASSISTANT_PERSONAL_KEY, next);
      discard();
      toast.success("Saved. Advance AI uses it from the next message.");
    },
    onError: (error) => toast.error(errorText(error)),
  });

  const close = async () => {
    if (
      dirty &&
      !(await confirmDialog({
        title: "Close without saving?",
        description: "Your changes in Personalization are not saved yet.",
        confirmLabel: "Discard changes",
        danger: true,
      }))
    )
      return;
    onClose();
  };

  const groups = isSuperAdmin ? [SHOP, PERSONAL] : [PERSONAL];

  return (
    <Dialog
      open
      flush
      size="xl"
      title="Settings"
      dismissible={!dirty}
      onClose={() => void close()}
      className="h-[calc(100dvh-1.5rem)] sm:h-[min(100%,46rem)]"
    >
      <div className="flex h-full min-h-0 flex-col md:flex-row">
        <Tabs
          label="Settings"
          className="px-5 md:hidden"
          value={section}
          options={groups.flat().map(({ value, label }) => ({ value, label }))}
          onChange={setSection}
        />
        <nav aria-label="Settings" className="hidden w-56 shrink-0 overflow-y-auto border-r border-line p-3 md:block">
          {groups.map((entries, index) => (
            <ul key={entries[0].value} className={`m-0 grid list-none gap-0.5 p-0 ${index ? "mt-3 border-t border-line pt-3" : ""}`}>
              {entries.map(({ value, label, icon: Icon }) => (
                <li key={value} className="m-0">
                  <button
                    type="button"
                    aria-current={section === value ? "page" : undefined}
                    onClick={() => setSection(value)}
                    className={`flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm transition-colors duration-150 ${
                      section === value ? "bg-brand-50 font-medium text-brand-700" : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <Icon aria-hidden className="size-4 shrink-0" />
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          ))}
        </nav>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div key={section} className="@container min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 md:px-7 md:py-6">
            {section === "usage" ? (
              <UsageSection drawChart={opened} />
            ) : section === "model" ? (
              <ModelSection onAddKey={() => setSection("key")} />
            ) : section === "key" ? (
              <KeySection />
            ) : personalQuery.isError ? (
              <ErrorState message={errorText(personalQuery.error)} onRetry={() => void personalQuery.refetch()} />
            ) : !personal || !draft ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : section === "personal" ? (
              <PersonalSection
                draft={draft}
                startersText={startersText ?? draft.starters.join("\n")}
                onChange={(change) => setChanges((previous) => ({ ...previous, ...change }))}
                onStartersChange={setStartersText}
              />
            ) : (
              <MemorySection personal={personal} />
            )}
          </div>
          {section === "personal" && dirty ? (
            <footer className="flex shrink-0 justify-end gap-2 border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <Button disabled={save.isLoading} onClick={discard}>
                Discard
              </Button>
              <Button variant="primary" loading={save.isLoading} onClick={() => draft && save.mutate(draft)}>
                Save changes
              </Button>
            </footer>
          ) : null}
        </div>
      </div>
    </Dialog>
  );
};

export default AssistantSettingsDialog;
