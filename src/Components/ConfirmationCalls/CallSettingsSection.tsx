import { Alert, Button, ErrorState, PasswordField, SelectField, Skeleton, Switch, TextField } from "@/Components/ui";
import { CALL_SETTINGS_KEY, CallSettings, getCallSettings, saveCallSettings } from "@/services/callServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { errorText } from "../Assistant/settings/errorText";

const HOURS = Array.from({ length: 25 }, (_, hour) => ({
  value: String(hour),
  label: hour === 0 || hour === 24 ? "Midnight" : hour === 12 ? "Noon" : `${hour % 12} ${hour < 12 ? "AM" : "PM"}`,
}));
const VOICES = [
  { value: "FEMALE", label: "Woman" },
  { value: "MALE", label: "Man" },
];

const Form = ({ settings }: { settings: CallSettings }) => {
  const queryClient = useQueryClient();
  const [apiKey, setApiKey] = useState("");
  const [shopName, setShopName] = useState(settings.shopName);
  const [deliveryNote, setDeliveryNote] = useState(settings.deliveryNote);
  const [voice, setVoice] = useState(settings.voice);
  const [fromHour, setFromHour] = useState(String(settings.fromHour));
  const [toHour, setToHour] = useState(String(settings.toHour));

  const save = useMutation({
    mutationFn: saveCallSettings,
    onSuccess: (next, patch) => {
      queryClient.setQueryData(CALL_SETTINGS_KEY, next);
      if (patch.apiKey) setApiKey("");
      toast.success(
        patch.enabled === undefined ? "Saved." : next.enabled ? "New Messenger orders are now called." : "Automatic calls are off.",
      );
    },
    onError: (cause) => toast.error(errorText(cause), { duration: 8000 }),
  });

  return (
    <>
      <Switch
        placement="end"
        label="Call new Messenger orders"
        description="Soon after the AI has a complete order, a voice reads it out and asks for 1 to confirm, 2 to cancel, or 3 for a person."
        checked={settings.enabled}
        disabled={save.isLoading || (!settings.connected && !settings.enabled)}
        onChange={(enabled) => save.mutate({ enabled })}
      />
      {settings.connected ? <Alert tone="success" title={`Connected to ${settings.accountName || "the call engine"}`} /> : null}
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate({ apiKey: apiKey.trim() });
        }}
      >
        <PasswordField
          label="Call engine API key"
          autoComplete="off"
          spellCheck={false}
          helper={
            settings.keyEnding
              ? `Saved, ends in ${settings.keyEnding}. Leave empty to keep it.`
              : "Make one in the call engine panel with the calls and webhooks permissions. Stored encrypted."
          }
          value={apiKey}
          onChange={(event) => setApiKey(event.target.value)}
        />
        <Button type="submit" loading={save.isLoading} disabled={!apiKey.trim()}>
          Connect
        </Button>
      </form>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate({ shopName, deliveryNote, voice, fromHour: Number(fromHour), toHour: Number(toHour) });
        }}
      >
        <TextField label="Shop name, as the voice says it" value={shopName} maxLength={80} onChange={(e) => setShopName(e.target.value)} />
        <TextField
          label="Said after the customer confirms"
          placeholder="২ থেকে ৩ দিনের মধ্যে পৌঁছে যাবে।"
          helper="Such as when the parcel comes. Empty: nothing is promised."
          value={deliveryNote}
          maxLength={200}
          onChange={(e) => setDeliveryNote(e.target.value)}
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <SelectField label="Voice" options={VOICES} value={voice} onChange={(e) => setVoice(e.target.value as CallSettings["voice"])} />
          <SelectField label="Call from" options={HOURS.slice(0, 24)} value={fromHour} onChange={(e) => setFromHour(e.target.value)} />
          <SelectField label="Until" options={HOURS.slice(1)} value={toHour} onChange={(e) => setToHour(e.target.value)} />
        </div>
        <Button type="submit" loading={save.isLoading}>
          Save call settings
        </Button>
      </form>
    </>
  );
};

/** Automatic calls that ask customers to confirm. */
const CallSettingsSection = () => {
  const { data, isError, refetch } = useQuery({
    queryKey: CALL_SETTINGS_KEY,
    queryFn: getCallSettings,
    refetchOnWindowFocus: false,
  });
  return (
    <section className="space-y-3">
      <h3 className="m-0 text-heading font-semibold text-gray-900">Confirmation calls</h3>
      {data ? (
        <Form settings={data} />
      ) : isError ? (
        <ErrorState message="Call settings could not be loaded." onRetry={() => void refetch()} />
      ) : (
        <Skeleton className="h-32 w-full" />
      )}
    </section>
  );
};

export default CallSettingsSection;
