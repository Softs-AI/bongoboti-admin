import { Alert, Button, confirmDialog, formatDayTime, PasswordField } from "@/Components/ui";
import { ASSISTANT_SETTINGS_KEY, useAssistantSettings } from "@/hooks/useAssistantSettings";
import { removeAssistantApiKey, saveAssistantApiKey, type AssistantSettings } from "@/services/assistantServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { errorText } from "./errorText";
import { SectionTitle } from "./shared";

const KEY_PAGE = "https://aistudio.google.com/apikey";

/** Adds, replaces or removes the Gemini API key. A saved key is never shown again. */
const KeySection = () => {
  const queryClient = useQueryClient();
  const { data: settings } = useAssistantSettings(true);
  const [apiKey, setApiKey] = useState("");
  const [error, setError] = useState("");
  const store = (next: AssistantSettings) => queryClient.setQueryData(ASSISTANT_SETTINGS_KEY, next);

  const save = useMutation({
    mutationFn: () => saveAssistantApiKey(apiKey.trim()),
    onSuccess: (next) => {
      store(next);
      setApiKey("");
      if (next.notice) toast(next.notice, { duration: 10_000 });
      else toast.success("API key saved. Advance AI is ready.");
    },
    onError: (cause) => setError(errorText(cause)),
  });

  const remove = useMutation({
    mutationFn: removeAssistantApiKey,
    onSuccess: (next) => {
      store(next);
      toast.success("API key removed.");
    },
    onError: (cause) => toast.error(errorText(cause)),
  });

  const confirmRemove = async () => {
    const sure = await confirmDialog({
      title: "Remove the saved API key?",
      description: "Advance AI stops replying until a key is added again, unless the server has its own key.",
      confirmLabel: "Remove key",
      danger: true,
    });
    if (sure) remove.mutate();
  };

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle title="API key" description="The key Advance AI uses to talk to Gemini, for the whole shop." />
      {settings?.source === "none" ? (
        <Alert tone="warning">No API key yet. Advance AI cannot reply without one.</Alert>
      ) : settings ? (
        <Alert
          tone="success"
          title={`Key in use ends in ${settings.keyEnding}`}
          action={
            settings.source === "panel" ? (
              <Button size="sm" loading={remove.isLoading} onClick={() => void confirmRemove()}>
                Remove
              </Button>
            ) : undefined
          }
        >
          {settings.source === "panel"
            ? `Saved ${formatDayTime(settings.updatedAt)}.`
            : "From the server's .env file. A key saved here is used instead."}
        </Alert>
      ) : null}
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!apiKey.trim() || save.isLoading) return;
          setError("");
          save.mutate();
        }}
      >
        <PasswordField
          label={settings?.source === "none" ? "Gemini API key" : "New Gemini API key"}
          autoComplete="off"
          spellCheck={false}
          placeholder="Paste the key"
          value={apiKey}
          error={error}
          helper={
            <>
              Get one from{" "}
              <a href={KEY_PAGE} target="_blank" rel="noreferrer" className="text-brand-600 underline">
                Google AI Studio
              </a>
              . It is checked with Gemini, then stored encrypted.
            </>
          }
          onChange={(event) => {
            setApiKey(event.target.value);
            setError("");
          }}
        />
        <Button type="submit" variant="primary" loading={save.isLoading} disabled={!apiKey.trim() || remove.isLoading}>
          Save key
        </Button>
      </form>
    </div>
  );
};

export default KeySection;
