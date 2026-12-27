import { Button, confirmDialog, EmptyState, formatDay, IconButton, Switch } from "@/Components/ui";
import { ASSISTANT_PERSONAL_KEY } from "@/hooks/useAssistantSettings";
import { forgetAssistantMemory, saveAssistantPersonal, type AssistantPersonal } from "@/services/assistantServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FiTrash2 } from "react-icons/fi";
import { errorText } from "./errorText";
import { SectionTitle, SettingRow } from "./shared";

/** What Advance AI learned about this admin. Changes here are saved at once. */
const MemorySection = ({ personal }: { personal: AssistantPersonal }) => {
  const queryClient = useQueryClient();
  const options = {
    onSuccess: (next: AssistantPersonal) => {
      queryClient.setQueryData(ASSISTANT_PERSONAL_KEY, next);
    },
    onError: (error: unknown) => {
      toast.error(errorText(error));
    },
  };
  const forget = useMutation({ mutationFn: forgetAssistantMemory, ...options });
  const toggle = useMutation({
    // From the saved preferences: a draft in Personalization is not saved along.
    mutationFn: (memory: boolean) => saveAssistantPersonal({ ...personal.preferences, memory }),
    ...options,
  });
  const { notes, preferences } = personal;

  const forgetAll = async () => {
    const sure = await confirmDialog({
      title: "Forget everything about you?",
      description: "Advance AI's notes about you are deleted for good. Your chats and Personalization stay.",
      confirmLabel: "Forget everything",
      danger: true,
    });
    if (sure) forget.mutate(undefined);
  };

  return (
    <div>
      <SectionTitle title="Memory" description="What Advance AI noted about how you like to work. Only you can see it here." />
      <SettingRow
        label="Learn from my chats"
        description="When off, Advance AI notes nothing new and does not use the notes below."
      >
        <Switch
          aria-label="Learn from my chats"
          checked={toggle.isLoading ? Boolean(toggle.variables) : preferences.memory}
          disabled={toggle.isLoading}
          onChange={(memory) => toggle.mutate(memory)}
        />
      </SettingRow>
      {notes.length ? (
        <>
          <ul aria-label="Notes" className={`m-0 list-none divide-y divide-line p-0 ${preferences.memory ? "" : "opacity-60"}`}>
            {notes.map((note) => (
              <li key={`${note.text}-${note.at}`} className="m-0 flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="m-0 text-sm break-words text-gray-900">{note.text}</p>
                  <p className="m-0 mt-0.5 text-xs text-gray-500">{formatDay(note.at)}</p>
                </div>
                <IconButton label={`Forget: ${note.text}`} disabled={forget.isLoading} onClick={() => forget.mutate(note.text)}>
                  <FiTrash2 className="size-4" />
                </IconButton>
              </li>
            ))}
          </ul>
          <Button size="sm" variant="danger-soft" className="mt-4" disabled={forget.isLoading} onClick={() => void forgetAll()}>
            Forget everything
          </Button>
        </>
      ) : (
        <EmptyState title="No notes yet" message="When you show how you like things done, Advance AI keeps a short note here." />
      )}
    </div>
  );
};

export default MemorySection;
