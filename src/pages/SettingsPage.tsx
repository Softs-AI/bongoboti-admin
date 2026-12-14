import OfferSettingsOverview from "@/Components/OfferSettingsComponents/OfferSettingsOverview";
import ShopSettingsPageOverview from "@/Components/ShopSettingsPageComponents/ShopSettingsPageOverview";
import { FiGift, FiSettings, FiShoppingBag } from "react-icons/fi";
import { useSearchParams } from "react-router-dom";

const TABS = [
  {
    key: "shop",
    label: "Store",
    description: "Branding, contact, delivery, SEO",
    icon: <FiShoppingBag />,
  },
  {
    key: "offers",
    label: "Offers",
    description: "Discounts, free delivery, popup",
    icon: <FiGift />,
  },
] as const;

const SettingsPage = () => {
  // Kept in the URL so /settings?tab=offers can be linked to directly.
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") === "offers" ? "offers" : "shop";

  return (
    <div className="mx-auto max-w-[1400px] px-2 pb-12 pt-2">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8a1538] to-[#7e132e] text-xl text-white shadow-sm">
            <FiSettings />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Settings
            </h1>
            <p className="text-sm text-slate-500">
              Manage how your store looks, sells and gets found.
            </p>
          </div>
        </div>

        <div
          role="tablist"
          className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSearchParams({ tab: tab.key })}
                className={`flex items-center gap-2.5 rounded-lg px-4 py-2 text-left transition ${
                  isActive
                    ? "bg-[#8a1538] text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="text-base">{tab.icon}</span>
                <span>
                  <span className="block text-sm font-semibold leading-tight">
                    {tab.label}
                  </span>
                  <span
                    className={`hidden text-[11px] leading-tight sm:block ${
                      isActive ? "text-white/80" : "text-slate-400"
                    }`}
                  >
                    {tab.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {activeTab === "offers" ? (
        <OfferSettingsOverview />
      ) : (
        <ShopSettingsPageOverview />
      )}
    </div>
  );
};

export default SettingsPage;
