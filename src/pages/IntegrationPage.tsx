import KeySection from "@/Components/Assistant/settings/KeySection";
import ModelSection from "@/Components/Assistant/settings/ModelSection";
import SoftAiSection from "@/Components/Assistant/settings/SoftAiSection";
import CallSettingsPanel from "@/Components/ConfirmationCalls/CallSettingsPanel";
import CourierSetup from "@/Components/Integration/CourierSetup";
import SmsSetup from "@/Components/Integration/SmsSetup";
import { PageHeader, Panel, Skeleton, Tabs } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { IntegrationTab } from "@/Routes";
import { useContext } from "react";
import { useSearchParams } from "react-router-dom";

const TABS: { value: IntegrationTab; label: string }[] = [
  { value: "calls", label: "Calls" },
  { value: "ai", label: "AI" },
  { value: "courier", label: "Courier" },
  { value: "sms", label: "SMS" },
];

/** The outside services the shop runs on. An admin sets up couriers only; the server keeps the rest for super admins. */
const IntegrationPage = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  // In the URL, so other pages can link to one service.
  const [searchParams, setSearchParams] = useSearchParams();
  const role = userDetails?.role;
  const tabs = role === "super-admin" ? TABS : TABS.filter(({ value }) => value === "courier");
  const active = tabs.find(({ value }) => value === searchParams.get("tab"))?.value ?? tabs[0].value;

  return (
    <div className="pb-1">
      <PageHeader title="Integration" description="Connect the services your shop uses for calls, AI, couriers and SMS." />
      {!role ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <>
          <Tabs
            label="Service"
            value={active}
            options={tabs}
            onChange={(tab) => setSearchParams({ tab }, { replace: true })}
            className="mb-6"
          />
          {active === "calls" ? (
            <CallSettingsPanel />
          ) : active === "ai" ? (
            <div className="grid items-start gap-5 xl:grid-cols-2">
              <Panel>
                <KeySection />
              </Panel>
              <Panel>
                <ModelSection />
              </Panel>
              <Panel>
                <SoftAiSection />
              </Panel>
            </div>
          ) : active === "sms" ? (
            <SmsSetup />
          ) : (
            <CourierSetup />
          )}
        </>
      )}
    </div>
  );
};

export default IntegrationPage;
