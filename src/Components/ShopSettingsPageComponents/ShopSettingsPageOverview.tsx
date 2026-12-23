import MetaCatalogSyncPanel from "@/Components/MetaCatalog/MetaCatalogSyncPanel";
import AdminImageSelector from "@/Components/ReusableComponents/AdminImageSelector";
import SeoFieldMeter from "@/Components/ReusableComponents/SeoFieldMeter";
import {
  AddButton,
  RemoveButton,
  SaveBar,
  SectionNav,
  SettingsCard,
  TagField,
} from "@/Components/SettingsUI/SettingsUI";
import {
  CurrencyField,
  ErrorState,
  Field,
  NumberField,
  Panel,
  PasswordField,
  RadioGroup,
  Skeleton,
  Switch,
  TextAreaField,
  TextField,
} from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  adminUpdateShopSettingsApi,
  getShopSettingsApi,
  ShopSettings,
} from "@/services/shopSettingsApis";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { FormEvent, useState } from "react";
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
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";

const SECTIONS = [
  { id: "branding", label: "Branding" },
  { id: "contact", label: "Contact" },
  { id: "social", label: "Social links" },
  { id: "announcement", label: "Announcement bar" },
  { id: "theme", label: "Seasonal theme" },
  { id: "delivery", label: "Delivery" },
  { id: "rewards", label: "Rewards and points" },
  { id: "meta-catalog", label: "Meta catalogue" },
  { id: "tracking", label: "Tracking and verification" },
  { id: "seo", label: "SEO and sharing" },
];

const SEASONAL_THEME_OPTIONS = [
  {
    value: "none",
    label: "None",
    description: "Default storefront, no effect",
  },
  {
    value: "winter",
    label: "Winter",
    description: "Soft drifting fog with light snowfall",
  },
  {
    value: "monsoon",
    label: "Monsoon",
    description: "Gentle rain with a cool, cloudy tint",
  },
  {
    value: "summer",
    label: "Summer",
    description: "Warm sun glow with floating sparkles",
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
    (file: File | null) => (file ? uploadImage(file, onUploaded) : onRemoved());

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      await toast.promise(mutateAsync(settings), {
        loading: "Saving settings...",
        success: "Settings saved",
        error: (err: { response?: { data?: { message?: string } } }) =>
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
      <Panel flush>
        <ErrorState message="Shop settings could not be loaded." onRetry={() => refetch()} />
      </Panel>
    );
  }

  const scrollTexts = settings.upperNavbarScrollText ?? [];
  const deliveryCharges = settings.deliveryCharges ?? [];
  const ogImages = settings.openGraphImages ?? [];

  const text = <K extends keyof ShopSettings>(key: K) => ({
    value: (settings[key] as string | undefined) ?? "",
    onChange: (event: { target: { value: string } }) =>
      set(key, event.target.value as ShopSettings[K]),
  });

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[11rem_minmax(0,1fr)]">
        {/* The wrapper fills the row, which gives the sticky nav room to move. */}
        <div className="hidden lg:block">
          <SectionNav sections={SECTIONS} />
        </div>

        <div className="max-w-4xl min-w-0 space-y-5">
          <SettingsCard
            id="branding"
            title="Branding"
            description="Logos and the line of text shown in the footer."
          >
            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
              <div className="space-y-4">
                <AdminImageSelector
                  label="Navbar logo, 120×80 px"
                  newImage={settings.logoUrl}
                  previousImage={settings.logoUrl ?? ""}
                  setNewImage={handleImage(
                    (key) => set("logoUrl", key),
                    () => set("logoUrl", ""),
                  )}
                />
                <TextField
                  label="Navbar logo alt text"
                  placeholder="e.g. Bongoboti logo"
                  {...text("logoAltText")}
                />
              </div>
              <div className="space-y-4">
                <AdminImageSelector
                  label="Footer logo, 300×300 px"
                  newImage={settings.footerLogoUrl}
                  previousImage={settings.footerLogoUrl ?? ""}
                  setNewImage={handleImage(
                    (key) => set("footerLogoUrl", key),
                    () => set("footerLogoUrl", ""),
                  )}
                />
                <TextField
                  label="Footer logo alt text"
                  {...text("footerLogoAltText")}
                />
              </div>
            </div>
            <TextAreaField
              label="Footer slogan"
              rows={2}
              placeholder="A short line about your store"
              {...text("footerSloganText")}
            />
          </SettingsCard>

          <SettingsCard
            id="contact"
            title="Contact"
            description="Shown in the footer and on the contact page."
          >
            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
              <TextField
                label="Address"
                className="sm:col-span-2"
                leading={<FiMapPin aria-hidden />}
                {...text("address")}
              />
              <TextField
                label="Phone number"
                type="tel"
                leading={<FiPhone aria-hidden />}
                {...text("phoneNumber")}
              />
              <TextField
                label="Email"
                type="email"
                leading={<FiMail aria-hidden />}
                {...text("email")}
              />
              <TextField
                label="WhatsApp number"
                type="tel"
                leading={<FaWhatsapp aria-hidden />}
                {...text("whatsAppNumber")}
              />
              <TextField
                label="Messenger link"
                leading={<FaFacebookMessenger aria-hidden />}
                placeholder="https://m.me/…"
                {...text("messenger")}
              />
            </div>
          </SettingsCard>

          <SettingsCard
            id="social"
            title="Social links"
            description="Leave a field empty to hide that icon on the storefront."
          >
            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
              {SOCIAL_FIELDS.map((social) => (
                <TextField
                  key={social.key}
                  label={social.label}
                  type="url"
                  leading={social.icon}
                  placeholder="https://"
                  {...text(social.key)}
                />
              ))}
            </div>
          </SettingsCard>

          <SettingsCard
            id="announcement"
            title="Announcement bar"
            description="Messages that scroll across the top of every page."
          >
            {scrollTexts.length > 0 ? (
              <>
                <p
                  aria-label="Preview"
                  className="truncate rounded-md bg-brand-600 px-3 py-2 text-xs text-white"
                >
                  {scrollTexts.filter(Boolean).join("   •   ") ||
                    "Preview appears here"}
                </p>
                <ol className="m-0 grid list-none grid-cols-1 gap-2">
                  {scrollTexts.map((message, i) => (
                    <li key={i} className="m-0 flex items-center gap-2">
                      <span
                        aria-hidden
                        className="w-5 shrink-0 text-center text-xs text-gray-500 tabular-nums"
                      >
                        {i + 1}
                      </span>
                      <TextField
                        className="flex-1"
                        aria-label={`Message ${i + 1}`}
                        value={message}
                        onChange={(event) =>
                          set(
                            "upperNavbarScrollText",
                            scrollTexts.map((t, j) =>
                              j === i ? event.target.value : t,
                            ),
                          )
                        }
                        placeholder="e.g. Free delivery on orders over ৳2000"
                      />
                      <RemoveButton
                        label={`Remove message ${i + 1}`}
                        onClick={() =>
                          set(
                            "upperNavbarScrollText",
                            scrollTexts.filter((_, j) => j !== i),
                          )
                        }
                      />
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <p className="text-ui text-gray-500">
                No messages, so the bar stays hidden.
              </p>
            )}
            <AddButton
              onClick={() => set("upperNavbarScrollText", [...scrollTexts, ""])}
            >
              Add message
            </AddButton>
          </SettingsCard>

          <SettingsCard
            id="theme"
            title="Seasonal theme"
            description="A light, decorative effect over the whole storefront. It never blocks clicks, and visitors who prefer reduced motion see no animation."
          >
            <RadioGroup
              aria-label="Seasonal theme"
              name="seasonal-theme"
              variant="card"
              value={settings.seasonalTheme ?? "none"}
              options={SEASONAL_THEME_OPTIONS}
              onChange={(value) => set("seasonalTheme", value)}
              helper="Changes appear on the storefront within about 5 minutes of saving."
            />
          </SettingsCard>

          <SettingsCard
            id="delivery"
            title="Delivery"
            description="Charges listed in the cart. For free delivery above a cart amount, use the Offers tab."
          >
            <Switch
              label="Free delivery on every order"
              description="Shows delivery as free across the storefront"
              checked={!!settings.isFreeDeliveryOn}
              onChange={(checked) => set("isFreeDeliveryOn", checked)}
            />
            {deliveryCharges.length > 0 ? (
              <div className="space-y-2">
                <div
                  aria-hidden
                  className="grid grid-cols-[minmax(0,1fr)_7.5rem_2.25rem] gap-2 text-xs font-medium text-gray-700 sm:grid-cols-[minmax(0,1fr)_10rem_2.25rem]"
                >
                  <span>Zone</span>
                  <span>Charge</span>
                </div>
                {deliveryCharges.map((charge, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-[minmax(0,1fr)_7.5rem_2.25rem] gap-2 sm:grid-cols-[minmax(0,1fr)_10rem_2.25rem]"
                  >
                    <TextField
                      aria-label={`Zone ${i + 1}`}
                      value={charge.label}
                      placeholder="e.g. Inside Dhaka"
                      onChange={(event) =>
                        set(
                          "deliveryCharges",
                          deliveryCharges.map((c, j) =>
                            j === i ? { ...c, label: event.target.value } : c,
                          ),
                        )
                      }
                    />
                    <CurrencyField
                      aria-label={`Charge for ${charge.label || `zone ${i + 1}`}`}
                      min={0}
                      value={charge.amount}
                      onChange={(event) =>
                        set(
                          "deliveryCharges",
                          deliveryCharges.map((c, j) =>
                            j === i
                              ? {
                                  ...c,
                                  amount: Number(event.target.value) || 0,
                                }
                              : c,
                          ),
                        )
                      }
                    />
                    <RemoveButton
                      label={`Remove ${charge.label || "delivery charge"}`}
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
            ) : null}
            <AddButton
              onClick={() =>
                set("deliveryCharges", [
                  ...deliveryCharges,
                  { label: "", amount: 0 },
                ])
              }
            >
              Add delivery zone
            </AddButton>
          </SettingsCard>

          <SettingsCard
            id="rewards"
            title="Rewards and points"
            description="Wallet points customers earn from purchases and referrals. 1 point is ৳1."
          >
            <NumberField
              label="Minimum points to redeem"
              helper="Customers can use their points at checkout once their wallet holds at least this many. Applies to the website, checkout and the Refer & Earn page."
              className="sm:max-w-80"
              trailing="points"
              min={1}
              value={settings.minRedeemPoints ?? 100}
              onChange={(event) =>
                set(
                  "minRedeemPoints",
                  Math.max(1, Math.floor(Number(event.target.value) || 0)),
                )
              }
            />
          </SettingsCard>

          <SettingsCard
            id="meta-catalog"
            title="Meta catalogue"
            description="Send your products to a Meta catalogue for Facebook and Instagram shops and catalogue ads."
          >
            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
              <TextField
                label="Catalogue ID"
                helper="Commerce Manager → your catalogue → Settings."
                value={settings.metaCatalogId ?? ""}
                placeholder="e.g. 1234567890123456"
                onChange={(event) =>
                  set("metaCatalogId", event.target.value.replace(/\s/g, ""))
                }
              />
              <PasswordField
                label="Access token"
                autoComplete="off"
                helper={
                  <>
                    {settings.hasMetaCatalogToken ? "A token is saved. " : ""}
                    Business Settings → System users → Generate token, with the{" "}
                    <b className="font-medium">catalog_management</b>{" "}
                    permission. Stored on the server only.
                  </>
                }
                value={settings.metaCatalogAccessToken ?? ""}
                placeholder={
                  settings.hasMetaCatalogToken
                    ? "Saved. Leave empty to keep it"
                    : "System-user token"
                }
                onChange={(event) =>
                  set("metaCatalogAccessToken", event.target.value.trim())
                }
              />
            </div>
            <Switch
              label="Update automatically"
              description="Send a product to Meta whenever it is added, edited or deleted"
              checked={settings.metaCatalogAutoSync !== false}
              onChange={(checked) => set("metaCatalogAutoSync", checked)}
            />
            <MetaCatalogSyncPanel
              unsavedCatalogId={settings.metaCatalogId ?? ""}
            />
          </SettingsCard>

          <SettingsCard
            id="tracking"
            title="Tracking and verification"
            description="Analytics containers and site ownership codes."
          >
            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
              <TextField
                label="Facebook domain verification"
                {...text("facebookDomainVerification")}
              />
              <TextField
                label="Google site verification"
                {...text("googleSiteVerification")}
              />
            </div>
            <TagField
              label="GTM IDs"
              helper="Press Enter after each ID, e.g. GTM-XXXXXXX"
              values={settings.gtmIds ?? []}
              onChange={(values) => set("gtmIds", values)}
              placeholder="GTM-XXXXXXX"
            />
            <TagField
              label="Google Tag Manager IDs"
              helper="Press Enter after each ID"
              values={settings.googleTagManagerIds ?? []}
              onChange={(values) => set("googleTagManagerIds", values)}
            />
          </SettingsCard>

          <SettingsCard
            id="seo"
            title="SEO and sharing"
            description="How the homepage looks in Google and when shared on social media."
          >
            <div className="rounded-md bg-gray-50 px-4 py-3">
              <p className="mb-2 text-xs font-medium text-gray-700">
                Search preview
              </p>
              <p className="truncate text-xs text-gray-500">
                {settings.openGraphUrl || "https://your-store.com"}
              </p>
              <p className="truncate text-lg leading-snug text-blue-700">
                {settings.metaTitle || "Your store title"}
              </p>
              <p className="line-clamp-2 text-sm break-words text-gray-600">
                {settings.metaDescription ||
                  "Your meta description appears here."}
              </p>
            </div>

            <TextField
              label="Meta title"
              helper={<SeoFieldMeter kind="title" value={settings.metaTitle} />}
              {...text("metaTitle")}
            />
            <TextAreaField
              label="Meta description"
              rows={3}
              helper={
                <SeoFieldMeter
                  kind="description"
                  value={settings.metaDescription}
                />
              }
              {...text("metaDescription")}
            />
            <TagField
              label="Meta keywords"
              helper="Press Enter or comma after each keyword"
              values={settings.metaKeywords ?? []}
              onChange={(values) => set("metaKeywords", values)}
            />

            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
              <TextField
                label="Open Graph URL"
                type="url"
                placeholder="https://"
                {...text("openGraphUrl")}
              />
              <TextField
                label="Open Graph site name"
                {...text("openGraphSiteName")}
              />
            </div>

            <Field
              group
              label="Open Graph images"
              helper="Shown when the site is shared. 1200×630 px works best."
            >
              {ogImages.length + newOgSlots > 0 ? (
                <div className="flex flex-wrap gap-4 *:w-40">
                  {ogImages.map((image, i) => (
                    <div key={image || i} className="min-w-0">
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
                    <div key={`new-${i}`} className="min-w-0">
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
              ) : null}
            </Field>
            <AddButton onClick={() => setNewOgSlots((count) => count + 1)}>
              Add image
            </AddButton>
          </SettingsCard>

          <SaveBar
            isDirty={isDirty}
            isSaving={saving}
            onDiscard={() => {
              setSettings(savedSettings);
              setNewOgSlots(0);
            }}
          />
        </div>
      </div>
    </form>
  );
}

const SettingsSkeleton = () => (
  <div
    role="status"
    aria-label="Loading"
    className="grid grid-cols-1 gap-6 lg:grid-cols-[11rem_minmax(0,1fr)]"
  >
    <Skeleton className="hidden h-72 w-full lg:block" />
    <div className="max-w-4xl space-y-5">
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-56 w-full" />
      ))}
    </div>
  </div>
);
