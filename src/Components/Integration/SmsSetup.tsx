import {
  Alert,
  Button,
  buttonClass,
  confirmDialog,
  ErrorState,
  FormGrid,
  FormSection,
  PasswordField,
  Skeleton,
  TextField,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import {
  adminSendSingleMessageApi,
  getAdminSmsDashboardApi,
  getSmsSettings,
  saveSmsSettings,
  SMS_SETTINGS_KEY,
  SmsSettings,
} from "@/services/smsService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { errorText } from "../Assistant/settings/errorText";

const onError = (cause: unknown) => toast.error(errorText(cause), { duration: 8000 });

const Account = ({ settings }: { settings: SmsSettings }) => {
  const queryClient = useQueryClient();
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [senderId, setSenderId] = useState(settings.senderId);
  const [balanceAccount, setBalanceAccount] = useState(settings.balanceAccount);
  const saved = settings.source === "panel";
  const save = useMutation({
    mutationFn: saveSmsSettings,
    onSuccess: (next) => {
      queryClient.setQueryData(SMS_SETTINGS_KEY, next);
      void queryClient.invalidateQueries(getAdminSmsDashboardApi().getKey());
      setApiKey("");
      setApiSecret("");
      toast.success("Saved. Send a test SMS to check it.");
    },
    onError,
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate({ apiKey, apiSecret, senderId, balanceAccount });
      }}
    >
      <FormSection title="SMS gateway" description="The REVE SMS account that sends order updates, codes and offers.">
        {settings.source === "none" ? (
          <Alert tone="warning">SMS is not set up yet, so no message is sent.</Alert>
        ) : (
          <Alert tone="success" title={`Key in use ends in ${settings.keyEnding}`}>
            {saved ? "Saved here." : "From the server's .env file. An account saved here is used instead."}
          </Alert>
        )}
        <FormGrid cols={2}>
          <PasswordField
            label="API key"
            autoComplete="new-password"
            spellCheck={false}
            required={!saved}
            helper={saved ? "Leave empty to keep the saved one." : undefined}
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
          />
          <PasswordField
            label="API secret"
            autoComplete="new-password"
            spellCheck={false}
            required={!saved}
            helper={saved ? "Leave empty to keep the saved one." : "Stored encrypted, like the key."}
            value={apiSecret}
            onChange={(event) => setApiSecret(event.target.value)}
          />
          <TextField
            label="Sender ID"
            required
            maxLength={40}
            helper="The name or number customers see."
            value={senderId}
            onChange={(event) => setSenderId(event.target.value)}
          />
          <TextField
            label="Balance account"
            maxLength={80}
            helper="Your client name at the gateway. The balance is looked up by it."
            value={balanceAccount}
            onChange={(event) => setBalanceAccount(event.target.value)}
          />
        </FormGrid>
        <Button type="submit" variant="primary" className="self-start" loading={save.isLoading}>
          Save SMS setup
        </Button>
      </FormSection>
    </form>
  );
};

const TestSms = ({ ready }: { ready: boolean }) => {
  const [phone, setPhone] = useState("");
  const test = useMutation({
    mutationFn: adminSendSingleMessageApi().api,
    onSuccess: () => toast.success("The gateway accepted the SMS."),
    onError,
  });
  return (
    <FormSection title="Try it" description="Sends one real SMS with the saved setup.">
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
  if (isError) return <ErrorState message="SMS settings could not be loaded." onRetry={() => void refetch()} />;
  if (!data) return <Skeleton className="h-64 w-full" />;
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <Account settings={data} />
      <TestSms ready={data.source !== "none"} />
    </div>
  );
};

export default SmsSetup;
