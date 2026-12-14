import MetaCatalogSyncPanel from "@/Components/MetaCatalog/MetaCatalogSyncPanel";
import AdminImageSelector from "@/Components/ReusableComponents/AdminImageSelector";
import AdminToggleField from "@/Components/ReusableComponents/AdminToggleField";
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";
import {
  AddButton,
  Field,
  RemoveButton,
  SaveBar,
  SectionNav,
  SettingsCard,
  TagInput,
  TextArea,
  TextInput,
} from "@/Components/SettingsUI/SettingsUI";
import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  adminUpdateShopSettingsApi,
  getShopSettingsApi,
  ShopSettings,
} from "@/services/shopSettingsApis";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  FaFacebookF,
  FaFacebookMessenger,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import {
  FiActivity,
  FiGift,
  FiShoppingBag,
  FiImage,
  FiMail,
  FiMapPin,
  FiPhone,
  FiPlus,
  FiSearch,
  FiShare2,
  FiSun,
  FiTruck,
  FiType,
} from "react-icons/fi";

const SECTIONS = [
  { id: "branding", label: "Branding", icon: <FiImage /> },
  { id: "contact", label: "Contact", icon: <FiPhone /> },
  { id: "social", label: "Social links", icon: <FiShare2 /> },
  { id: "announcement", label: "Announcement bar", icon: <FiType /> },
  { id: "theme", label: "Seasonal theme", icon: <FiSun /> },
  { id: "delivery", label: "Delivery", icon: <FiTruck /> },
  { id: "rewards", label: "Rewards & points", icon: <FiGift /> },
  { id: "meta-catalog", label: "Meta Catalog", icon: <FiShoppingBag /> },
  { id: "tracking", label: "Tracking & verification", icon: <FiActivity /> },
  { id: "seo", label: "SEO & sharing", icon: <FiSearch /> },
];

const SEASONAL_THEME_OPTIONS = [
  {
    value: "none",
    emoji: "✨",
    label: "None",
    description: "Default storefront, no effect",
    swatch: "from-slate-50 to-slate-100",
  },
  {
    value: "winter",
    emoji: "❄️",
    label: "Winter",
    description: "Soft drifting fog with light snowfall",
    swatch: "from-sky-50 to-slate-200",
  },
  {
    value: "monsoon",
    emoji: "🌧️",
    label: "Monsoon",
    description: "Gentle rain with a cool, cloudy tint",
    swatch: "from-slate-200 to-sky-200",
  },
  {
    value: "summer",
    emoji: "☀️",
    label: "Summer",
    description: "Warm sun glow with floating sparkles",
    swatch: "from-amber-50 to-orange-100",
  },
] as const;

const SOCIAL_FIELDS = [
  { key: "facebook", label: "Facebook", icon: <FaFacebookF /> },
  { key: "instagram", label: "Instagram", icon: <FaInstagram /> },
  { key: "twitter", label: "X (Twitter)", icon: <FaXTwitter /> },
  { key: "youtube", label: "YouTube", icon: <FaYoutube /> },
  { key: "linkedin", label: "LinkedIn", icon: <FaLinkedinIn /> },
  { key: "tiktok", label: "TikTok", icon: <FaTiktok /> },
] as const;

export default function ShopSettingsPageOverview() {
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  // Last saved copy, for "Unsaved changes" and Discard.
  const [savedSettings, setSavedSettings] = useState<ShopSettings | null>(null);
  // Empty Open Graph upload slots the admin has added but not filled yet.
  const [newOgSlots, setNewOgSlots] = useState(0);
  const [saving, setSaving] = useState(false);

  const { api, getKey } = getShopSettingsApi();
  const { isLoading, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    onSuccess: (data) => {
      setSettings(data?.result);
      setSavedSettings(data?.result);
    },
  });

  const { api: AdminUpdateSettings } = adminUpdateShopSettingsApi();
  const queryClient = useQueryClient();
  const { mutateAsync } = useMutation(AdminUpdateSettings, {
    onSuccess: () => {
      refetch();
      // The catalog panel reads the saved id/token from the server.
      queryClient.invalidateQueries(["getMetaCatalogApi"]);
    },
  });

  const isDirty =
    !!settings && JSON.stringify(settings) !== JSON.stringify(savedSettings);

  const set = <K extends keyof ShopSettings>(key: K, value: ShopSettings[K]) =>
    setSettings((prev) => (prev ? { ...prev, [key]: value } : prev));

  const uploadImage = async (file: File, onComplete: (key: string) => void) => {
    try {
      const { data } = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, {
        folderName: "shopImages",
        filename: file.name,
        extension: file.name.split(".").pop(),
        contentType: file.type,
      });
      await fetch(data.signed_url, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      onComplete(data.key);
      toast.success("Image uploaded successfully");
    } catch {
      toast.error("Error uploading image");
    }
  };

  /** AdminImageSelector passes a File to upload, or null once deleted. */
  const handleImage =
    (onUploaded: (key: string) => void, onRemoved: () => void) =>
    (file: File | null) =>
      file ? uploadImage(file, onUploaded) : onRemoved();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      await toast.promise(mutateAsync(settings), {
        loading: "Saving settings...",
        success: "Settings saved",
        error: (err: any) =>
          err?.response?.data?.message || "Failed to save settings",
      });
    } catch {
      // The toast already shows what went wrong.
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <SettingsSkeleton />;
  if (!settings) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        Shop settings could not be loaded.
      </div>
    );
  }

  const scrollTexts = settings.upperNavbarScrollText ?? [];
  const deliveryCharges = settings.deliveryCharges ?? [];
  const ogImages = settings.openGraphImages ?? [];

  return (
    <form onSubmit={handleSubmit}>
      <SaveBar
        title="Store settings"
        description="Branding, contact details, delivery and SEO for the storefront."
        isDirty={isDirty}
        isSaving={saving}
        onDiscard={() => {
          setSettings(savedSettings);
          setNewOgSlots(0);
        }}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <SectionNav sections={SECTIONS} />

        <div className="space-y-5">
          {/* ===== Branding ===== */}
          <SettingsCard
            id="branding"
            icon={<FiImage />}
            title="Branding"
            description="Logos and the line of text shown in the footer."
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                <AdminImageSelector
                  label="Navbar logo · 120×80 px"
                  newImage={settings.logoUrl}
                  previousImage={settings.logoUrl ?? ""}
                  setNewImage={handleImage(
                    (key) => set("logoUrl", key),
                    () => set("logoUrl", ""),
                  )}
                />
                <Field label="Logo alt text">
                  <TextInput
                    value={settings.logoAltText ?? ""}
                    onChange={(v) => set("logoAltText", v)}
                    placeholder="e.g. Bongoboti logo"
                  />
                </Field>
              </div>
              <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                <AdminImageSelector
                  label="Footer logo · 300×300 px"
                  newImage={settings.footerLogoUrl}
                  previousImage={settings.footerLogoUrl ?? ""}
                  setNewImage={handleImage(
                    (key) => set("footerLogoUrl", key),
                    () => set("footerLogoUrl", ""),
                  )}
                />
                <Field label="Footer logo alt text">
                  <TextInput
                    value={settings.footerLogoAltText ?? ""}
                    onChange={(v) => set("footerLogoAltText", v)}
                  />
                </Field>
              </div>
            </div>
            <Field label="Footer slogan">
              <TextArea
                rows={2}
                value={settings.footerSloganText ?? ""}
                onChange={(v) => set("footerSloganText", v)}
                placeholder="A short line about your store"
              />
            </Field>
          </SettingsCard>

          {/* ===== Contact ===== */}
          <SettingsCard
            id="contact"
            icon={<FiPhone />}
            title="Contact"
            description="Shown in the footer and on the contact page."
          >
            <Field label="Address">
              <TextInput
                prefix={<FiMapPin />}
                value={settings.address ?? ""}
                onChange={(v) => set("address", v)}
              />
            </Field>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Phone number">
                <TextInput
                  type="tel"
                  prefix={<FiPhone />}
                  value={settings.phoneNumber ?? ""}
                  onChange={(v) => set("phoneNumber", v)}
                />
              </Field>
              <Field label="Email">
                <TextInput
                  type="email"
                  prefix={<FiMail />}
                  value={settings.email ?? ""}
                  onChange={(v) => set("email", v)}
                />
              </Field>
              <Field label="WhatsApp number">
                <TextInput
                  type="tel"
                  prefix={<FaWhatsapp />}
                  value={settings.whatsAppNumber ?? ""}
                  onChange={(v) => set("whatsAppNumber", v)}
                />
              </Field>
              <Field label="Messenger link">
                <TextInput
                  prefix={<FaFacebookMessenger />}
                  value={settings.messenger ?? ""}
                  onChange={(v) => set("messenger", v)}
                  placeholder="https://m.me/…"
                />
              </Field>
            </div>
          </SettingsCard>

          {/* ===== Social ===== */}
          <SettingsCard
            id="social"
            icon={<FiShare2 />}
            title="Social links"
            description="Leave a field empty to hide that icon on the storefront."
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {SOCIAL_FIELDS.map((social) => (
                <Field key={social.key} label={social.label}>
                  <TextInput
                    type="url"
                    prefix={social.icon}
                    value={settings[social.key] ?? ""}
                    onChange={(v) => set(social.key, v)}
                    placeholder="https://"
                  />
                </Field>
              ))}
            </div>
          </SettingsCard>

          {/* ===== Announcement bar ===== */}
          <SettingsCard
            id="announcement"
            icon={<FiType />}
            title="Announcement bar"
            description="Messages that scroll across the top of every page."
          >
            {scrollTexts.length > 0 && (
              <div className="overflow-hidden rounded-lg bg-[#8a1538] px-3 py-2 text-xs font-medium text-white">
                <p className="truncate">
                  {scrollTexts.filter(Boolean).join("   •   ") ||
                    "Preview appears here"}
                </p>
              </div>
            )}
            <div className="space-y-2">
              {scrollTexts.map((text, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-5 shrink-0 text-center text-xs font-semibold text-slate-400">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <TextInput
                      value={text}
                      onChange={(v) =>
                        set(
                          "upperNavbarScrollText",
                          scrollTexts.map((t, j) => (j === i ? v : t)),
                        )
                      }
                      placeholder="e.g. Free delivery on orders over ৳2000"
                    />
                  </div>
                  <RemoveButton
                    label="Remove message"
                    onClick={() =>
                      set(
                        "upperNavbarScrollText",
                        scrollTexts.filter((_, j) => j !== i),
                      )
                    }
                  />
                </div>
              ))}
            </div>
            <AddButton
              onClick={() =>
                set("upperNavbarScrollText", [...scrollTexts, ""])
              }
            >
              <FiPlus /> Add message
            </AddButton>
          </SettingsCard>

          {/* ===== Seasonal theme ===== */}
          <SettingsCard
            id="theme"
            icon={<FiSun />}
            title="Seasonal theme"
            description="A light, decorative effect over the whole storefront. It never blocks clicks, and visitors who prefer reduced motion see no animation."
          >
            <div
              role="radiogroup"
              aria-label="Seasonal theme"
              className="grid grid-cols-2 gap-3 lg:grid-cols-4"
            >
              {SEASONAL_THEME_OPTIONS.map((option) => {
                const selected =
                  (settings.seasonalTheme ?? "none") === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => set("seasonalTheme", option.value)}
                    className={`group relative overflow-hidden rounded-xl border p-3 text-left transition ${
                      selected
                        ? "border-[#8a1538] ring-2 ring-[#8a1538]/25"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <span
                      className={`mb-2 flex h-14 items-center justify-center rounded-lg bg-gradient-to-br text-2xl ${option.swatch}`}
                    >
                      {option.emoji}
                    </span>
                    <span className="block text-sm font-semibold text-slate-800">
                      {option.label}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {option.description}
                    </span>
                    {selected && (
                      <span className="absolute right-2 top-2 rounded-full bg-[#8a1538] px-2 py-0.5 text-[10px] font-semibold text-white">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500">
              Changes appear on the storefront within about 5 minutes of saving.
            </p>
          </SettingsCard>

          {/* ===== Delivery ===== */}
          <SettingsCard
            id="delivery"
            icon={<FiTruck />}
            title="Delivery"
            description="Charges listed in the cart. For free delivery above a cart amount, use Offer Settings."
          >
            <AdminToggleField
              label="Free delivery on every order"
              description="Shows delivery as free across the storefront"
              icon={<FiTruck />}
              checked={!!settings.isFreeDeliveryOn}
              onChange={(checked) => set("isFreeDeliveryOn", checked)}
            />
            <div className="space-y-2">
              {deliveryCharges.length > 0 && (
                <div className="hidden grid-cols-[minmax(0,1fr)_160px_36px] gap-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:grid">
                  <span>Zone</span>
                  <span>Charge</span>
                  <span />
                </div>
              )}
              {deliveryCharges.map((charge, i) => (
                <div
                  key={i}
                  className="grid grid-cols-[minmax(0,1fr)_120px_36px] gap-2 sm:grid-cols-[minmax(0,1fr)_160px_36px]"
                >
                  <TextInput
                    value={charge.label}
                    placeholder="e.g. Inside Dhaka"
                    onChange={(v) =>
                      set(
                        "deliveryCharges",
                        deliveryCharges.map((c, j) =>
                          j === i ? { ...c, label: v } : c,
                        ),
                      )
                    }
                  />
                  <TextInput
                    type="number"
                    min={0}
                    prefix="৳"
                    value={charge.amount}
                    onChange={(v) =>
                      set(
                        "deliveryCharges",
                        deliveryCharges.map((c, j) =>
                          j === i ? { ...c, amount: Number(v) || 0 } : c,
                        ),
                      )
                    }
                  />
                  <RemoveButton
                    label="Remove delivery charge"
                    onClick={() =>
                      set(
                        "deliveryCharges",
                        deliveryCharges.filter((_, j) => j !== i),
                      )
                    }
                  />
                </div>
              ))}
            </div>
            <AddButton
              onClick={() =>
                set("deliveryCharges", [
                  ...deliveryCharges,
                  { label: "", amount: 0 },
                ])
              }
            >
              <FiPlus /> Add delivery zone
            </AddButton>
          </SettingsCard>

          {/* ===== Rewards ===== */}
          <SettingsCard
            id="rewards"
            icon={<FiGift />}
            title="Rewards & points"
            description="Wallet points customers earn from purchases and referrals (1 point = ৳1)."
          >
            <Field
              label="Minimum points to redeem"
              hint="Customers can use their points at checkout once their wallet holds at least this many. Applies to the website, checkout and the Refer & Earn page."
            >
              <TextInput
                type="number"
                min={1}
                value={settings.minRedeemPoints ?? 100}
                onChange={(v) =>
                  set("minRedeemPoints", Math.max(1, Math.floor(Number(v) || 0)))
                }
              />
            </Field>
          </SettingsCard>

          {/* ===== Meta Catalog ===== */}
          <SettingsCard
            id="meta-catalog"
            icon={<FiShoppingBag />}
            title="Meta Catalog"
            description="Send your products to a Meta catalog for Facebook & Instagram shops and catalog ads."
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field
                label="Meta Catalog ID"
                hint="Commerce Manager → your catalog → Settings."
              >
                <TextInput
                  value={settings.metaCatalogId ?? ""}
                  placeholder="e.g. 1234567890123456"
                  onChange={(v) => set("metaCatalogId", v.replace(/\s/g, ""))}
                />
              </Field>
              <Field
                label="Catalog access token"
                hint={
                  <>
                    {settings.hasMetaCatalogToken ? "✓ A token is saved. " : ""}
                    Business Settings → System users → Generate token, with the{" "}
                    <b>catalog_management</b> permission. Stored on the server
                    only.
                  </>
                }
              >
                <input
                  type="password"
                  autoComplete="off"
                  value={settings.metaCatalogAccessToken ?? ""}
                  placeholder={
                    settings.hasMetaCatalogToken
                      ? "Saved — leave empty to keep it"
                      : "System-user token with catalog_management"
                  }
                  onChange={(e) =>
                    set("metaCatalogAccessToken", e.target.value.trim())
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20"
                />
              </Field>
            </div>
            <AdminToggleField
              label="Update automatically"
              description="Send a product to Meta whenever it is added, edited or deleted"
              icon={<FiShoppingBag />}
              checked={settings.metaCatalogAutoSync !== false}
              onChange={(checked) => set("metaCatalogAutoSync", checked)}
            />
            <MetaCatalogSyncPanel
              unsavedCatalogId={settings.metaCatalogId ?? ""}
            />
          </SettingsCard>

          {/* ===== Tracking ===== */}
          <SettingsCard
            id="tracking"
            icon={<FiActivity />}
            title="Tracking & verification"
            description="Analytics containers and site ownership codes."
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Facebook domain verification">
                <TextInput
                  value={settings.facebookDomainVerification ?? ""}
                  onChange={(v) => set("facebookDomainVerification", v)}
                />
              </Field>
              <Field label="Google site verification">
                <TextInput
                  value={settings.googleSiteVerification ?? ""}
                  onChange={(v) => set("googleSiteVerification", v)}
                />
              </Field>
            </div>
            <Field label="GTM IDs" hint="Press Enter after each ID, e.g. GTM-XXXXXXX">
              <TagInput
                values={settings.gtmIds ?? []}
                onChange={(values) => set("gtmIds", values)}
                placeholder="GTM-XXXXXXX"
              />
            </Field>
            <Field label="Google Tag Manager IDs" hint="Press Enter after each ID">
              <TagInput
                values={settings.googleTagManagerIds ?? []}
                onChange={(values) => set("googleTagManagerIds", values)}
              />
            </Field>
          </SettingsCard>

          {/* ===== SEO ===== */}
          <SettingsCard
            id="seo"
            icon={<FiSearch />}
            title="SEO & sharing"
            description="How the homepage looks in Google and when shared on social media."
          >
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Search preview
              </p>
              <p className="truncate text-xs text-slate-500">
                {settings.openGraphUrl || "https://your-store.com"}
              </p>
              <p className="truncate text-lg leading-snug text-[#1a0dab]">
                {settings.metaTitle || "Your store title"}
              </p>
              <p className="line-clamp-2 text-sm text-slate-600">
                {settings.metaDescription ||
                  "Your meta description appears here."}
              </p>
            </div>

            <Field
              label="Meta title"
              hint={<SeoFieldMeter kind="title" value={settings.metaTitle} />}
            >
              <TextInput
                value={settings.metaTitle ?? ""}
                onChange={(v) => set("metaTitle", v)}
              />
            </Field>
            <Field
              label="Meta description"
              hint={
                <SeoFieldMeter
                  kind="description"
                  value={settings.metaDescription}
                />
              }
            >
              <TextArea
                value={settings.metaDescription ?? ""}
                onChange={(v) => set("metaDescription", v)}
              />
            </Field>
            <Field label="Meta keywords" hint="Press Enter or comma after each keyword">
              <TagInput
                values={settings.metaKeywords ?? []}
                onChange={(values) => set("metaKeywords", values)}
              />
            </Field>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Open Graph URL">
                <TextInput
                  type="url"
                  value={settings.openGraphUrl ?? ""}
                  onChange={(v) => set("openGraphUrl", v)}
                  placeholder="https://"
                />
              </Field>
              <Field label="Open Graph site name">
                <TextInput
                  value={settings.openGraphSiteName ?? ""}
                  onChange={(v) => set("openGraphSiteName", v)}
                />
              </Field>
            </div>

            <Field
              label="Open Graph images"
              hint="Shown when the site is shared. 1200×630 px works best."
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {ogImages.map((image, i) => (
                  <div
                    key={image || i}
                    className="rounded-xl border border-slate-100 bg-slate-50/60 p-3"
                  >
                    <AdminImageSelector
                      label={`Image ${i + 1}`}
                      newImage={image}
                      previousImage={image}
                      setNewImage={handleImage(
                        (key) =>
                          set(
                            "openGraphImages",
                            ogImages.map((img, j) => (j === i ? key : img)),
                          ),
                        () =>
                          set(
                            "openGraphImages",
                            ogImages.filter((_, j) => j !== i),
                          ),
                      )}
                    />
                  </div>
                ))}
                {Array.from({ length: newOgSlots }, (_, i) => (
                  <div
                    key={`new-${i}`}
                    className="rounded-xl border border-dashed border-slate-200 p-3"
                  >
                    <AdminImageSelector
                      label="New image"
                      newImage=""
                      previousImage=""
                      setNewImage={(file: File | null) => {
                        setNewOgSlots((count) => Math.max(0, count - 1));
                        if (file) {
                          uploadImage(file, (key) =>
                            setSettings((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    openGraphImages: [
                                      ...(prev.openGraphImages ?? []),
                                      key,
                                    ],
                                  }
                                : prev,
                            ),
                          );
                        }
                      }}
                    />
                  </div>
                ))}
              </div>
            </Field>
            <AddButton onClick={() => setNewOgSlots((count) => count + 1)}>
              <FiPlus /> Add image
            </AddButton>
          </SettingsCard>
        </div>
      </div>
    </form>
  );
}

const SettingsSkeleton = () => (
  <div className="animate-pulse space-y-5">
    <div className="h-14 rounded-xl bg-slate-200/70" />
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <div className="hidden space-y-2 lg:block">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="h-8 rounded-lg bg-slate-200/70" />
        ))}
      </div>
      <div className="space-y-5">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-56 rounded-2xl bg-slate-200/70" />
        ))}
      </div>
    </div>
  </div>
);
