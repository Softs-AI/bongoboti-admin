import { Alert, Button, confirmDialog, PasswordField, SelectField } from "@/Components/ui";
import { ASSISTANT_SETTINGS_KEY, useAssistantSettings } from "@/hooks/useAssistantSettings";
import { chooseSoftAi, getSoftAiModels, removeSoftAi, type AssistantSettings } from "@/services/assistantServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { errorText } from "./errorText";
import { SectionTitle } from "./shared";

/** Runs Dalal Chat on our own hosted models: a key, then the models it can use. */
const SoftAiSection = () => {
  const queryClient = useQueryClient();
  const { data: settings } = useAssistantSettings(true);
  const [apiKey, setApiKey] = useState("");
  // The key whose models are listed: set on leaving the field, not per letter.
  const [listedKey, setListedKey] = useState("");
  const [picked, setPicked] = useState<string>();
  const model = picked ?? settings?.softModel ?? "";

  const models = useQuery({
    queryKey: ["soft-ai-models", listedKey, settings?.softKeyEnding],
    queryFn: () => getSoftAiModels(listedKey || undefined),
    enabled: Boolean(listedKey || settings?.softKeyEnding),
    retry: false,
    cacheTime: 0,
    refetchOnWindowFocus: false,
  });
  const names = models.data ?? [];

  const store = (next: AssistantSettings, message: string) => {
    queryClient.setQueryData(ASSISTANT_SETTINGS_KEY, next);
    setApiKey("");
    setListedKey("");
    setPicked(undefined);
    toast.success(message);
  };
  const save = useMutation({
    mutationFn: chooseSoftAi,
    onSuccess: (next) => store(next, `Dalal Chat now uses ${next.softModel}.`),
    onError: (cause) => toast.error(errorText(cause)),
  });
  const remove = useMutation({
    mutationFn: removeSoftAi,
    onSuccess: (next) => store(next, "Soft AI key removed."),
    onError: (cause) => toast.error(errorText(cause)),
  });

  const confirmRemove = async () => {
    const sure = await confirmDialog({
      title: "Remove the Soft AI key?",
      description: "Dalal Chat goes back to Gemini.",
      confirmLabel: "Remove key",
      danger: true,
    });
    if (sure) remove.mutate();
  };

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle
        title="Soft AI"
        description="Our own hosted models, for Dalal Chat. Messenger replies and calls stay on Gemini. To go back, choose a Gemini model."
      />
      {settings?.softKeyEnding ? (
        <Alert
          tone={settings.softModel ? "success" : "info"}
          title={settings.softModel ? `In use: ${settings.softModel}` : "Not in use"}
          action={
            <Button size="sm" loading={remove.isLoading} onClick={() => void confirmRemove()}>
              Remove
            </Button>
          }
        >
          Saved key ends in {settings.softKeyEnding}.
        </Alert>
      ) : null}
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (names.includes(model) && !save.isLoading) save.mutate({ model, apiKey: apiKey.trim() || undefined });
        }}
      >
        <PasswordField
          label={settings?.softKeyEnding ? "New Soft AI key" : "Soft AI key"}
          autoComplete="off"
          spellCheck={false}
          placeholder="Paste the key"
          value={apiKey}
          helper={settings?.softKeyEnding ? "Leave empty to keep the saved key." : "Stored encrypted."}
          onChange={(event) => setApiKey(event.target.value)}
          onBlur={() => setListedKey(apiKey.trim())}
        />
        <SelectField
          label="Model"
          options={names.map((name) => ({ value: name, label: name }))}
          placeholder={
            models.isFetching
              ? "Loading models…"
              : names.length
                ? "Choose a model"
                : models.data
                  ? "No models are deployed"
                  : "Enter a key to see the models"
          }
          error={models.isError ? errorText(models.error) : undefined}
          disabled={!names.length || save.isLoading}
          value={model}
          onChange={(event) => setPicked(event.target.value)}
        />
        <Button
          type="submit"
          variant="primary"
          loading={save.isLoading}
          disabled={!names.includes(model) || (!apiKey.trim() && model === settings?.softModel) || remove.isLoading}
        >
          Use Soft AI
        </Button>
      </form>
    </div>
  );
};

export default SoftAiSection;
