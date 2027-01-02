import {
  Alert,
  Button,
  buttonClass,
  confirmDialog,
  ErrorState,
  FormGrid,
  FormSection,
  PasswordField,
  SelectField,
  Skeleton,
  TextAreaField,
  TextField,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import {
  adminSendSingleMessageApi,
  getAdminSmsDashboardApi,
  getSmsSettings,
  saveSmsSettings,
  SMS_SETTINGS_KEY,
  type SmsField,
  type SmsProvider,
  type SmsSettings,
} from "@/services/smsService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { errorText } from "../Assistant/settings/errorText";

const onError = (cause: unknown) => toast.error(errorText(cause), { duration: 8000 });

const ProviderField = ({
  field,
  saved,
  value,
  onChange,
}: {
  field: SmsField;
  /** Last characters of the saved secret; undefined when none is saved. */
  saved?: string;
  value: string;
  onChange: (value: string) => void;
}) => {
  const common = {
    label: field.label,
    required: field.required && saved === undefined,
    placeholder: field.placeholder,
    value,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  };
  if (field.secret) {
    const keep = `Leave empty to keep the saved one${saved ? `, ending in ${saved}` : ""}.`;
    return (
      <PasswordField
        {...common}
        autoComplete="new-password"
        spellCheck={false}
        helper={[field.helper, saved === undefined ? "Stored encrypted." : keep].filter(Boolean).join(" ")}
      />
    );
  }
  if (field.type === "select") {
    return <SelectField {...common} placeholder={undefined} helper={field.helper} options={field.options ?? []} />;
  }
  if (field.type === "textarea") {
    return <TextAreaField {...common} className="@md:col-span-2" autoGrow spellCheck={false} helper={field.helper} />;
  }
  return <TextField {...common} maxLength={300} helper={field.helper} />;
};

/** The chosen gateway's own fields. Remounted when another gateway is chosen. */
const Account = ({ settings, provider, onChoose }: { settings: SmsSettings; provider: SmsProvider; onChoose: (id: string) => void }) => {
  const queryClient = useQueryClient();
  const [values, setValues] = useState(provider.values);
  const inUse = settings.source !== "none" && settings.provider === provider.id;
  const current = settings.providers.find((entry) => entry.id === settings.provider);
  const save = useMutation({
    mutationFn: saveSmsSettings,
    onSuccess: (next) => {
      queryClient.setQueryData(SMS_SETTINGS_KEY, next);
      // As saved, without the secrets just typed.
      setValues(next.providers.find(({ id }) => id === provider.id)?.values ?? {});
      void queryClient.invalidateQueries(getAdminSmsDashboardApi().getKey());
      toast.success(`Saved. SMS now goes through ${provider.label}. Send a test SMS to check it.`);
    },
    onError,
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate({ provider: provider.id, values });
      }}
    >
      <FormSection title="SMS gateway" description="The account that sends order updates, codes and offers.">
        {settings.source === "none" ? (
          <Alert tone="warning">SMS is not set up yet, so no message is sent.</Alert>
        ) : (
          <Alert tone="success" title={`${current?.label ?? "A gateway"} is in use`}>
            {settings.source === "env" ? "Its account is in the server's .env file. An account saved here is used instead." : null}
            {inUse ? null : ` It stays in use until you save ${provider.label}.`}
          </Alert>
        )}
        <SelectField
          label="Gateway"
          required
          helper={provider.hint}
          options={settings.providers.map(({ id, label }) => ({ value: id, label }))}
          value={provider.id}
          disabled={save.isLoading}
          onChange={(event) => onChoose(event.target.value)}
        />
        <FormGrid cols={2}>
          {provider.fields.map((field) => (
            <ProviderField
              key={field.key}
              field={field}
              saved={provider.savedSecrets[field.key]}
              value={values[field.key] ?? ""}
              onChange={(value) => setValues((before) => ({ ...before, [field.key]: value }))}
            />
          ))}
        </FormGrid>
        <Button type="submit" variant="primary" className="self-start" loading={save.isLoading}>
          {inUse || settings.source === "none" ? "Save SMS setup" : `Save and use ${provider.label}`}
        </Button>
      </FormSection>
    </form>
  );
};

const TestSms = ({ ready, gateway }: { ready: boolean; gateway?: string }) => {
  const [phone, setPhone] = useState("");
  const test = useMutation({
    mutationFn: adminSendSingleMessageApi().api,
    onSuccess: () => toast.success("The gateway accepted the SMS."),
    onError,
  });
  return (
    <FormSection title="Try it" description={ready && gateway ? `Sends one real SMS through ${gateway}.` : "Sends one real SMS with the saved setup."}>
      <form
        className="flex flex-wrap items-start gap-3"
        onSubmit={async (event) => {
          event.preventDefault();
          const mobileNumber = phone.trim();
          const confirmed = await confirmDialog({
            title: `Send a test SMS to ${mobileNumber}?`,
            description: "It is a real message and uses SMS balance.",
            confirmLabel: "Send SMS",
          });
          if (confirmed) test.mutate({ mobileNumber, message: "Test SMS from your shop's admin panel." });
        }}
      >
        <TextField
          className="min-w-0 flex-1 basis-60"
          label="Your phone number"
          type="tel"
          placeholder="01XXXXXXXXX"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />
        <Button type="submit" className="mt-5.5" loading={test.isLoading} disabled={!ready || !phone.trim()}>
          Send test SMS
        </Button>
      </form>
      <Link to={ROUTES.ELIT_BUZZ()} className={`${buttonClass("secondary")} self-start`}>
        See sent messages
      </Link>
    </FormSection>
  );
};

/** The SMS gateway account. For super admins. */
const SmsSetup = () => {
  const { data, isError, refetch } = useQuery({
    queryKey: SMS_SETTINGS_KEY,
    queryFn: getSmsSettings,
    refetchOnWindowFocus: false,
  });
  const [chosen, setChosen] = useState<string>();
  if (isError) return <ErrorState message="SMS settings could not be loaded." onRetry={() => void refetch()} />;
  if (!data) return <Skeleton className="h-64 w-full" />;
  const provider = data.providers.find(({ id }) => id === (chosen ?? data.provider)) ?? data.providers[0];
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <Account key={provider.id} settings={data} provider={provider} onChoose={setChosen} />
      <TestSms ready={data.source !== "none"} gateway={data.providers.find(({ id }) => id === data.provider)?.label} />
    </div>
  );
};

export default SmsSetup;
