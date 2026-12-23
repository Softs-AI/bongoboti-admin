import OfferSettingsOverview from "@/Components/OfferSettingsComponents/OfferSettingsOverview";
import ShopSettingsPageOverview from "@/Components/ShopSettingsPageComponents/ShopSettingsPageOverview";
import { PageHeader, Tabs } from "@/Components/ui";
import { useSearchParams } from "react-router-dom";

const TABS = [
  { value: "shop", label: "Store" },
  { value: "offers", label: "Offers" },
] as { value: "shop" | "offers"; label: string }[];

const SettingsPage = () => {
  // Kept in the URL so /settings?tab=offers can be linked to directly.
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") === "offers" ? "offers" : "shop";

  return (
    <div>
      <PageHeader
        title="Settings"
        description="How your store looks, sells and gets found."
      />
      <Tabs
        label="Settings area"
        value={activeTab}
        options={TABS}
        onChange={(tab) => setSearchParams({ tab })}
        className="mb-6"
      />

      {activeTab === "offers" ? (
        <OfferSettingsOverview />
      ) : (
        <ShopSettingsPageOverview />
      )}
    </div>
  );
};

export default SettingsPage;
