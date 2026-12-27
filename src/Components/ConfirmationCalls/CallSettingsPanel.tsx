import {
  Alert,
  Button,
  confirmDialog,
  ErrorState,
  FormGrid,
  FormSection,
  NumberField,
  PasswordField,
  SelectField,
  Skeleton,
  Switch,
  TextField,
} from "@/Components/ui";
import { CALL_SETTINGS_KEY, CallSettings, getCallSettings, saveCallSettings, testCall } from "@/services/callServices";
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
const WAITS = [
  { value: "30", label: "30 seconds after the order" },
  { value: "90", label: "90 seconds after the order" },
  { value: "300", label: "5 minutes after the order" },
  { value: "900", label: "15 minutes after the order" },
  { value: "1800", label: "30 minutes after the order" },
];
const RETRIES = [
  { value: "0", label: "Do not call again" },
  { value: "1", label: "Call once more" },
  { value: "2", label: "Call twice more" },
];

const onError = (cause: unknown) => toast.error(errorText(cause), { duration: 8000 });

const useSave = (message: string, onSaved?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveCallSettings,
    onSuccess: (next) => {
      queryClient.setQueryData(CALL_SETTINGS_KEY, next);
      onSaved?.();
      toast.success(message);
    },
    onError,
  });
};

const AutomaticCalls = ({ settings }: { settings: CallSettings }) => {
  const save = useSave("Saved.");
  const locked = (on: boolean) => save.isLoading || (!settings.connected && !on);
  return (
    <FormSection title="Automatic calls" description="A voice reads the order out and asks for 1 to confirm, 2 to cancel, or 3 for a person.">
      <div className="space-y-4">
        <Switch
          placement="end"
          label="Website orders"
          description="Orders customers place themselves, with money to pay on delivery. On 1 the order becomes Confirmed."
          checked={settings.websiteEnabled}
          disabled={locked(settings.websiteEnabled)}
          onChange={(websiteEnabled) => save.mutate({ websiteEnabled })}
        />
        <Switch
          placement="end"
          label="Messenger orders"
          description="Orders the AI took in Messenger. On 1 the draft becomes a confirmed order."
          checked={settings.enabled}
          disabled={locked(settings.enabled)}
          onChange={(enabled) => save.mutate({ enabled })}
        />
      </div>
    </FormSection>
  );
};

const Timing = ({ settings }: { settings: CallSettings }) => {
  const [wait, setWait] = useState(String(settings.waitSeconds));
  const [from, setFrom] = useState(String(settings.fromHour));
  const [to, setTo] = useState(String(settings.toHour));
  const [retries, setRetries] = useState(String(settings.retries));
  const [limit, setLimit] = useState(String(settings.dailyLimit));
  const save = useSave("Saved. It applies to calls from now on.");
  const waits = WAITS.some(({ value }) => value === wait) ? WAITS : [...WAITS, { value: wait, label: `${wait} seconds after the order` }];
  const hoursError = Number(from) >= Number(to) && "The end must be after the start.";
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate({
          waitSeconds: Number(wait),
          fromHour: Number(from),
          toHour: Number(to),
          retries: Number(retries),
          dailyLimit: Number(limit),
        });
      }}
    >
      <FormSection title="When to call" description="For automatic calls. The Call button works at any hour.">
        <FormGrid cols={2}>
          <SelectField label="Call" options={waits} value={wait} onChange={(e) => setWait(e.target.value)} />
          <SelectField
            label="If nobody answers a website order"
            helper="About 30 minutes later. Messenger customers are asked in the chat instead."
            options={RETRIES}
            value={retries}
            onChange={(e) => setRetries(e.target.value)}
          />
          <SelectField label="From" options={HOURS.slice(0, 24)} value={from} onChange={(e) => setFrom(e.target.value)} />
          <SelectField
            label="Until"
            error={hoursError}
            helper="Orders after this are called the next day."
            options={HOURS.slice(1)}
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
          <NumberField
            label="Most automatic calls in a day"
            helper="Stops the cost if somebody places fake orders."
            required
            min={1}
            max={1000}
            step={1}
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
          />
        </FormGrid>
        <Button type="submit" className="self-start" loading={save.isLoading} disabled={Boolean(hoursError)}>
          Save times
        </Button>
      </FormSection>
    </form>
  );
};

const VoiceSettings = ({ settings }: { settings: CallSettings }) => {
  const [shopName, setShopName] = useState(settings.shopName);
  const [deliveryNote, setDeliveryNote] = useState(settings.deliveryNote);
  const [voice, setVoice] = useState(settings.voice);
  const save = useSave("Saved. The next call uses it.");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate({ shopName, deliveryNote, voice });
      }}
    >
      <FormSection title="What the voice says">
        <FormGrid cols={2}>
          <TextField label="Shop name" required value={shopName} maxLength={80} onChange={(e) => setShopName(e.target.value)} />
          <SelectField label="Voice" options={VOICES} value={voice} onChange={(e) => setVoice(e.target.value as CallSettings["voice"])} />
          <TextField
            className="sm:col-span-full"
            label="Said after the customer confirms"
            placeholder="২ থেকে ৩ দিনের মধ্যে পৌঁছে যাবে।"
            helper="Such as when the parcel comes. Empty: nothing is promised."
            value={deliveryNote}
            maxLength={200}
            onChange={(e) => setDeliveryNote(e.target.value)}
          />
        </FormGrid>
        <Button type="submit" className="self-start" loading={save.isLoading}>
          Save voice
        </Button>
      </FormSection>
    </form>
  );
};

const Connection = ({ settings }: { settings: CallSettings }) => {
  const [apiKey, setApiKey] = useState("");
  const [phone, setPhone] = useState("");
  const save = useSave("Connected.", () => setApiKey(""));
  const test = useMutation({ mutationFn: testCall, onSuccess: () => toast.success("Calling. The phone rings in a moment."), onError });
  return (
    <FormSection title="Call engine" description="The service that places the calls. The voice uses the Gemini key from the Dalal Chat page.">
      <div className="space-y-5">
        {settings.connected ? <Alert tone="success" title={`Connected to ${settings.accountName || "the call engine"}`} /> : null}
        <form
          className="flex flex-wrap items-start gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate({ apiKey: apiKey.trim() });
          }}
        >
          <PasswordField
            className="min-w-0 flex-1 basis-60"
            label="API key"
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
          <Button type="submit" className="mt-5.5" loading={save.isLoading} disabled={!apiKey.trim()}>
            Connect
          </Button>
        </form>
        <form
          className="flex flex-wrap items-start gap-3"
          onSubmit={async (event) => {
            event.preventDefault();
            const confirmed = await confirmDialog({
              title: `Call ${phone.trim()}?`,
              description: "This is a real call about a made-up order. It uses talk time, and what is pressed changes no order.",
              confirmLabel: "Call now",
            });
            if (confirmed) test.mutate(phone.trim());
          }}
        >
          <TextField
            className="min-w-0 flex-1 basis-60"
            label="Try it on your own phone"
            type="tel"
            placeholder="01XXXXXXXXX"
            helper="With the saved voice settings."
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
          <Button type="submit" className="mt-5.5" loading={test.isLoading} disabled={!settings.connected || !phone.trim()}>
            Test call
          </Button>
        </form>
      </div>
    </FormSection>
  );
};

/** Everything about the automatic confirmation calls. For super admins. */
const CallSettingsPanel = () => {
  const { data, isError, refetch } = useQuery({
    queryKey: CALL_SETTINGS_KEY,
    queryFn: getCallSettings,
    refetchOnWindowFocus: false,
  });
  if (isError) return <ErrorState message="Call settings could not be loaded." onRetry={() => void refetch()} />;
  if (!data) return <Skeleton className="h-64 w-full" />;
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <div className="space-y-5">
        <AutomaticCalls settings={data} />
        <Connection settings={data} />
      </div>
      <div className="space-y-5">
        <Timing settings={data} />
        <VoiceSettings settings={data} />
      </div>
    </div>
  );
};

export default CallSettingsPanel;
