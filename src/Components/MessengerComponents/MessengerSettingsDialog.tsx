import {
  Alert,
  Button,
  buttonClass,
  Dialog,
  ErrorState,
  PasswordField,
  Skeleton,
  Switch,
  TextAreaField,
  TextField,
} from "@/Components/ui";
import {
  allowLateOrderUpdates,
  getMessengerSettings,
  MESSENGER_KEY,
  MESSENGER_SETTINGS_KEY,
  MESSENGER_WEBHOOK_URL,
  saveMessengerSettings,
  testMessengerEmail,
  testMessengerSettings,
} from "@/services/messengerServices";
import { ROUTES } from "@/Routes";
import { MessengerSettings } from "@/Types/messengerTypes";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiExternalLink } from "react-icons/fi";
import { Link } from "react-router-dom";
import { errorText } from "../Assistant/settings/errorText";

const MAX_FACTS = 5000;

const META_LINKS = [
  { label: "Open Meta apps", href: "https://developers.facebook.com/apps/" },
  { label: "Open system users, for the token", href: "https://business.facebook.com/settings/system-users" },
];

const CopyField = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-end gap-2">
    <TextField className="min-w-0 flex-1" label={label} readOnly value={value} />
    <Button
      onClick={() =>
        navigator.clipboard.writeText(value).then(
          () => toast.success("Copied"),
          () => toast.error("Could not copy. Select the text instead."),
        )
      }
    >
      Copy
    </Button>
  </div>
);

const SettingsForm = ({ settings }: { settings: MessengerSettings }) => {
  const queryClient = useQueryClient();
  const [appId, setAppId] = useState(settings.appId);
  const [pageId, setPageId] = useState(settings.pageId);
  const [pageToken, setPageToken] = useState("");
  const [appSecret, setAppSecret] = useState("");
  const [shopFacts, setShopFacts] = useState(settings.shopFacts);
  const savedEmails = settings.alertEmails.join(", ");
  const [emails, setEmails] = useState(savedEmails);

  const store = (next: MessengerSettings, message: string) => {
    queryClient.setQueryData(MESSENGER_SETTINGS_KEY, next);
    void queryClient.invalidateQueries({ queryKey: [MESSENGER_KEY] });
    if (next.notice) toast(next.notice, { duration: 10_000 });
    else toast.success(message);
  };
  const onError = (cause: unknown) => toast.error(errorText(cause), { duration: 8000 });

  const connect = useMutation({
    mutationFn: () =>
      saveMessengerSettings({
        appId: appId.trim(),
        pageId: pageId.trim(),
        pageToken: pageToken.trim(),
        appSecret: appSecret.trim(),
      }),
    onSuccess: (next) => {
      setPageToken("");
      setAppSecret("");
      store(next, "Page connected.");
    },
    onError,
  });
  const facts = useMutation({
    mutationFn: () => saveMessengerSettings({ shopFacts }),
    onSuccess: (next) => store(next, "Saved. The AI uses it from the next reply."),
    onError,
  });
  const alerts = useMutation({
    mutationFn: () => saveMessengerSettings({ alertEmails: emails.split(/[\s,;]+/).filter(Boolean) }),
    onSuccess: (next) => {
      setEmails(next.alertEmails.join(", "));
      store(next, next.alertsGoTo.length ? "Saved. Send a test email to check it." : "No emails will be sent.");
    },
    onError,
  });
  const testEmail = useMutation({
    mutationFn: testMessengerEmail,
    onSuccess: () => toast.success("Test email sent. Check the inbox and the spam folder."),
    onError,
  });
  const ai = useMutation({
    mutationFn: (aiEnabled: boolean) => saveMessengerSettings({ aiEnabled }),
    onSuccess: (next) => store(next, next.aiEnabled ? "AI now answers the Page." : "AI is off for the whole Page."),
    onError,
  });
  const updates = useMutation({
    mutationFn: (orderUpdates: boolean) => saveMessengerSettings({ orderUpdates }),
    onSuccess: (next) => store(next, next.orderUpdates ? "Customers now hear how their order moves." : "Order updates are off."),
    onError,
  });
  const lateUpdates = useMutation({
    mutationFn: allowLateOrderUpdates,
    onSuccess: (next) => store(next, "Order updates now go out after 24 hours too."),
    onError,
  });
  const test = useMutation({
    mutationFn: testMessengerSettings,
    onSuccess: (next) => store(next, "The connection works."),
    onError,
  });

  return (
    <div className="space-y-6">
      <Switch
        placement="end"
        label="AI answers the Page"
        description="Off: messages still arrive here, and only staff reply."
        checked={settings.aiEnabled}
        disabled={ai.isLoading || (!settings.connected && !settings.aiEnabled)}
        onChange={(value) => ai.mutate(value)}
      />

      <section className="space-y-3">
        <Switch
          placement="end"
          label="Order updates in Messenger"
          description="Customers who ordered here hear about the call, the courier, where the parcel is, and the delivery."
          checked={settings.orderUpdates}
          disabled={updates.isLoading || (!settings.connected && !settings.orderUpdates)}
          onChange={(value) => updates.mutate(value)}
        />
        {settings.orderUpdates ? (
          <Alert
            tone={settings.lateUpdates ? "success" : "warning"}
            title={settings.lateUpdates ? "Updates go out after 24 hours too" : "After 24 hours, staff send the updates"}
            action={
              settings.lateUpdates ? undefined : (
                <Button size="sm" loading={lateUpdates.isLoading} onClick={() => lateUpdates.mutate()}>
                  Ask Meta
                </Button>
              )
            }
          >
            {settings.lateUpdates
              ? null
              : "They wait in the chat for 7 days, for one click. To send them automatically, Meta has to approve the messages. The Page token needs the permission page_utility_messaging."}
          </Alert>
        ) : null}
      </section>

      <section className="space-y-3">
        <h3 className="m-0 text-heading font-semibold text-gray-900">What the AI may say about the shop</h3>
        <TextAreaField
          label="Delivery, returns, payment and opening hours"
          helper="Products and prices come from the catalogue. For anything not written here, the AI asks your team."
          rows={6}
          maxLength={MAX_FACTS}
          value={shopFacts}
          onChange={(event) => setShopFacts(event.target.value)}
        />
        <Button loading={facts.isLoading} disabled={shopFacts === settings.shopFacts} onClick={() => facts.mutate()}>
          Save text
        </Button>
        <p className="m-0 text-ui text-gray-500">
          Details and photos of one product go in{" "}
          <Link to={ROUTES.MESSENGER_KNOWLEDGE()} className="font-medium text-brand-600 underline">
            Product knowledge
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="m-0 text-heading font-semibold text-gray-900">Email alerts</h3>
        <TextField
          label="Send alerts to"
          placeholder="name@example.com"
          helper={
            savedEmails || !settings.alertsGoTo.length
              ? "When a customer needs a person, or an order is confirmed. Up to 5 addresses, with commas between."
              : `Now they go to ${settings.alertsGoTo[0]}, the address in Shop settings.`
          }
          value={emails}
          onChange={(event) => setEmails(event.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          <Button loading={alerts.isLoading} disabled={emails.trim() === savedEmails} onClick={() => alerts.mutate()}>
            Save emails
          </Button>
          <Button
            variant="ghost"
            loading={testEmail.isLoading}
            disabled={!settings.alertsGoTo.length || emails.trim() !== savedEmails}
            onClick={() => testEmail.mutate()}
          >
            Send a test email
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="m-0 text-heading font-semibold text-gray-900">Confirmation calls</h3>
        <Link to={ROUTES.INTEGRATION("calls")} className={buttonClass("secondary")}>
          Open call setup
        </Link>
      </section>

      <section className="space-y-3">
        <h3 className="m-0 text-heading font-semibold text-gray-900">Facebook Page</h3>
        {settings.connected ? (
          <Alert
            tone="success"
            title={`Connected to ${settings.pageName || settings.pageId}`}
            action={
              <Button size="sm" loading={test.isLoading} onClick={() => test.mutate()}>
                Test connection
              </Button>
            }
          />
        ) : null}
        <div className="flex flex-wrap gap-2">
          {META_LINKS.map(({ label, href }) => (
            <a key={href} href={href} target="_blank" rel="noreferrer" className={buttonClass("secondary", "sm")}>
              {label}
              <FiExternalLink aria-hidden className="size-3.5" />
            </a>
          ))}
        </div>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            connect.mutate();
          }}
        >
          <TextField label="App ID" inputMode="numeric" value={appId} onChange={(event) => setAppId(event.target.value)} />
          <TextField label="Page ID" inputMode="numeric" value={pageId} onChange={(event) => setPageId(event.target.value)} />
          <PasswordField
            label="Page access token"
            autoComplete="off"
            spellCheck={false}
            helper={settings.tokenEnding ? `Saved, ends in ${settings.tokenEnding}. Leave empty to keep it.` : "Stored encrypted and never shown again."}
            value={pageToken}
            onChange={(event) => setPageToken(event.target.value)}
          />
          <PasswordField
            label="App secret"
            autoComplete="off"
            spellCheck={false}
            helper={settings.hasAppSecret ? "Saved. Leave empty to keep it." : "Stored encrypted and never shown again."}
            value={appSecret}
            onChange={(event) => setAppSecret(event.target.value)}
          />
          <Button
            type="submit"
            variant="primary"
            loading={connect.isLoading}
            disabled={
              !pageToken.trim() && !appSecret.trim() && pageId.trim() === settings.pageId && appId.trim() === settings.appId
            }
          >
            Save connection
          </Button>
        </form>
        <p className="m-0 text-ui text-gray-500">
          Saving also sets the webhook in the Meta app. These two are only for doing that by hand.
        </p>
        <CopyField label="Webhook address, for the Meta app" value={MESSENGER_WEBHOOK_URL} />
        <CopyField label="Verify token, for the Meta app" value={settings.verifyToken} />
      </section>
    </div>
  );
};

/** The Page connection and what the AI knows. For super admins. */
const MessengerSettingsDialog = ({ onClose }: { onClose: () => void }) => {
  const { data, isError, refetch } = useQuery({
    queryKey: MESSENGER_SETTINGS_KEY,
    queryFn: getMessengerSettings,
    refetchOnWindowFocus: false,
  });
  return (
    <Dialog open size="lg" title="Messenger settings" onClose={onClose}>
      {data ? (
        <SettingsForm settings={data} />
      ) : isError ? (
        <ErrorState message="Settings could not be loaded." onRetry={() => void refetch()} />
      ) : (
        <div className="space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      )}
    </Dialog>
  );
};

export default MessengerSettingsDialog;
