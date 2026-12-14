import AdminImageSelector from "@/Components/ReusableComponents/AdminImageSelector";
import {
  Field,
  SaveBar,
  SelectInput,
  SettingsCard,
  TextInput,
} from "@/Components/SettingsUI/SettingsUI";
import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  adminUpdateOfferSettingsApi,
  getOfferSettingsApi,
  OfferDiscountType,
  OfferSchedule,
  OfferSettings,
} from "@/services/offerSettingsApis";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { ReactNode, useState } from "react";
import toast from "react-hot-toast";
import { FiGift, FiImage, FiPercent, FiTag, FiTruck } from "react-icons/fi";
import Switch from "react-switch";
import OfferScheduleEditor from "./OfferScheduleEditor";
import { DEFAULT_SCHEDULE, isScheduleActive } from "./offerScheduleUtils";

type OfferKey = Exclude<keyof OfferSettings, "updatedAt">;

const withDefaults = (data?: Partial<OfferSettings>): OfferSettings => {
  const schedule = (value?: Partial<OfferSchedule>): OfferSchedule => ({
    ...DEFAULT_SCHEDULE,
    ...value,
    weekDays: value?.weekDays ?? [],
  });
  return {
    flatDiscount: {
      isActive: false,
      label: "",
      discountType: "PERCENT",
      value: 0,
      ...data?.flatDiscount,
      schedule: schedule(data?.flatDiscount?.schedule),
    },
    freeDelivery: {
      isActive: false,
      label: "",
      minCartAmount: 0,
      ...data?.freeDelivery,
      schedule: schedule(data?.freeDelivery?.schedule),
    },
    cartDiscount: {
      isActive: false,
      label: "",
      minCartAmount: 0,
      discountType: "PERCENT",
      value: 0,
      maxDiscount: 0,
      ...data?.cartDiscount,
      schedule: schedule(data?.cartDiscount?.schedule),
    },
    popupBanner: {
      isActive: false,
      imageUrl: "",
      redirectUrl: "",
      ...data?.popupBanner,
      schedule: schedule(data?.popupBanner?.schedule),
    },
  };
};

const DISCOUNT_TYPES = [
  { value: "PERCENT", label: "Percentage (%)" },
  { value: "FIXED", label: "Fixed amount (৳)" },
];

const toAmount = (value: string) => Math.max(0, Number(value) || 0);

/** Whether the offer is showing on the storefront right now. */
const StatusPill = ({
  isActive,
  schedule,
}: {
  isActive: boolean;
  schedule: OfferSchedule;
}) => {
  const [label, className, dot] = !isActive
    ? ["Off", "bg-slate-100 text-slate-500 ring-slate-200", "bg-slate-400"]
    : isScheduleActive(schedule)
      ? [
          "Live now",
          "bg-emerald-50 text-emerald-700 ring-emerald-200",
          "bg-emerald-500 animate-pulse",
        ]
      : ["Scheduled", "bg-amber-50 text-amber-700 ring-amber-200", "bg-amber-500"];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${className}`}
    >
      <span className={`size-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
};

/** One offer: header with status and on/off switch, fields, then schedule. */
const OfferCard = ({
  icon,
  title,
  description,
  isActive,
  schedule,
  onToggle,
  onScheduleChange,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  isActive: boolean;
  schedule: OfferSchedule;
  onToggle: (value: boolean) => void;
  onScheduleChange: (schedule: OfferSchedule) => void;
  children: ReactNode;
}) => (
  <SettingsCard
    icon={icon}
    title={title}
    description={description}
    action={
      <div className="flex items-center gap-3">
        <StatusPill isActive={isActive} schedule={schedule} />
        <Switch
          checked={isActive}
          onChange={onToggle}
          onColor="#8a1538"
          offColor="#e5e7eb"
          uncheckedIcon={false}
          checkedIcon={false}
          handleDiameter={16}
          height={22}
          width={40}
          aria-label={`Turn ${title} on or off`}
        />
      </div>
    }
  >
    <div className={isActive ? "" : "opacity-60 transition"}>{children}</div>
    <OfferScheduleEditor schedule={schedule} onChange={onScheduleChange} />
  </SettingsCard>
);

const OfferSettingsOverview = () => {
  const [offers, setOffers] = useState<OfferSettings>(withDefaults());
  // Last saved copy, for "Unsaved changes" and Discard.
  const [savedOffers, setSavedOffers] = useState<OfferSettings>(withDefaults());
  const [saving, setSaving] = useState(false);

  const load = (data?: Partial<OfferSettings>) => {
    const value = withDefaults(data);
    setOffers(value);
    setSavedOffers(value);
  };

  const { api, getKey } = getOfferSettingsApi();
  const { isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    onSuccess: (data) => load(data?.result),
  });

  const { api: updateApi } = adminUpdateOfferSettingsApi();
  const { mutateAsync } = useMutation(updateApi, {
    onSuccess: (data) => load(data?.result),
  });

  const isDirty = JSON.stringify(offers) !== JSON.stringify(savedOffers);

  const update = <K extends OfferKey>(
    key: K,
    patch: Partial<OfferSettings[K]>,
  ) => setOffers((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));

  const handleUploadImage = async (file: File) => {
    try {
      const { data } = await axios.post(`${BASE_URL_ADMIN}/aws/upload-others`, {
        folderName: "offerImages",
        filename: file.name,
        extension: file.name.split(".").pop(),
        contentType: file.type,
      });
      await fetch(data.signed_url, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      update("popupBanner", { imageUrl: data.key });
      toast.success("Image uploaded successfully");
    } catch {
      toast.error("Error uploading image");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await toast.promise(mutateAsync(offers), {
        loading: "Saving offers...",
        success: "Offers saved",
        error: (error) =>
          error?.response?.data?.message || "Failed to save offers",
      });
    } catch {
      // The toast already shows what went wrong.
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-5">
        <div className="h-14 rounded-xl bg-slate-200/70" />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-72 rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      </div>
    );
  }

  const { flatDiscount, freeDelivery, cartDiscount, popupBanner } = offers;
  const flatPreview =
    flatDiscount.discountType === "PERCENT"
      ? `${flatDiscount.value}% OFF`
      : `৳${flatDiscount.value} OFF`;

  return (
    <form onSubmit={handleSubmit}>
      <SaveBar
        title="Offer settings"
        description="Scheduled offers for website checkout. Admin and landing page orders aren't affected."
        isDirty={isDirty}
        isSaving={saving}
        onDiscard={() => setOffers(savedOffers)}
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
        <OfferCard
          icon={<FiTag />}
          title="Flat discount"
          description="Extra discount on every product, with a badge on product cards."
          isActive={flatDiscount.isActive}
          schedule={flatDiscount.schedule}
          onToggle={(isActive) => update("flatDiscount", { isActive })}
          onScheduleChange={(schedule) => update("flatDiscount", { schedule })}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Badge text" hint="e.g. 11.11, Friday Deal">
              <TextInput
                value={flatDiscount.label}
                maxLength={20}
                onChange={(label) => update("flatDiscount", { label })}
              />
            </Field>
            <Field label="Discount type">
              <SelectInput
                value={flatDiscount.discountType}
                options={DISCOUNT_TYPES}
                onChange={(value) =>
                  update("flatDiscount", {
                    discountType: value as OfferDiscountType,
                  })
                }
              />
            </Field>
            <Field
              label={
                flatDiscount.discountType === "PERCENT"
                  ? "Discount"
                  : "Discount per item"
              }
            >
              <TextInput
                type="number"
                min={0}
                prefix={flatDiscount.discountType === "PERCENT" ? "%" : "৳"}
                value={flatDiscount.value}
                onChange={(v) => update("flatDiscount", { value: toAmount(v) })}
              />
            </Field>
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Card badge
            </span>
            <span className="rounded bg-red-600 px-2 py-0.5 text-[11px] font-bold uppercase text-white shadow-sm">
              {flatDiscount.label || "Offer"}
            </span>
            <span className="text-xs font-semibold text-slate-600">
              {flatPreview}
            </span>
          </div>
        </OfferCard>

        <OfferCard
          icon={<FiTruck />}
          title="Free delivery"
          description="Delivery becomes free once the cart reaches a minimum amount."
          isActive={freeDelivery.isActive}
          schedule={freeDelivery.schedule}
          onToggle={(isActive) => update("freeDelivery", { isActive })}
          onScheduleChange={(schedule) => update("freeDelivery", { schedule })}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Label" hint="Shown in the cart">
              <TextInput
                value={freeDelivery.label}
                onChange={(label) => update("freeDelivery", { label })}
                placeholder="Free Delivery"
              />
            </Field>
            <Field
              label="Minimum cart amount"
              hint="0 makes delivery free on every order"
            >
              <TextInput
                type="number"
                min={0}
                prefix="৳"
                value={freeDelivery.minCartAmount}
                onChange={(v) =>
                  update("freeDelivery", { minCartAmount: toAmount(v) })
                }
              />
            </Field>
          </div>
        </OfferCard>

        <OfferCard
          icon={<FiPercent />}
          title="Cart amount discount"
          description="Extra discount once the cart reaches a minimum amount."
          isActive={cartDiscount.isActive}
          schedule={cartDiscount.schedule}
          onToggle={(isActive) => update("cartDiscount", { isActive })}
          onScheduleChange={(schedule) => update("cartDiscount", { schedule })}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Label" hint="Shown in the cart">
              <TextInput
                value={cartDiscount.label}
                onChange={(label) => update("cartDiscount", { label })}
                placeholder="Mega Saver"
              />
            </Field>
            <Field label="Minimum cart amount">
              <TextInput
                type="number"
                min={0}
                prefix="৳"
                value={cartDiscount.minCartAmount}
                onChange={(v) =>
                  update("cartDiscount", { minCartAmount: toAmount(v) })
                }
              />
            </Field>
            <Field label="Discount type">
              <SelectInput
                value={cartDiscount.discountType}
                options={DISCOUNT_TYPES}
                onChange={(value) =>
                  update("cartDiscount", {
                    discountType: value as OfferDiscountType,
                  })
                }
              />
            </Field>
            <Field label="Discount">
              <TextInput
                type="number"
                min={0}
                prefix={cartDiscount.discountType === "PERCENT" ? "%" : "৳"}
                value={cartDiscount.value}
                onChange={(v) => update("cartDiscount", { value: toAmount(v) })}
              />
            </Field>
            {cartDiscount.discountType === "PERCENT" && (
              <Field label="Maximum discount" hint="0 means no limit">
                <TextInput
                  type="number"
                  min={0}
                  prefix="৳"
                  value={cartDiscount.maxDiscount}
                  onChange={(v) =>
                    update("cartDiscount", { maxDiscount: toAmount(v) })
                  }
                />
              </Field>
            )}
          </div>
        </OfferCard>

        <OfferCard
          icon={<FiImage />}
          title="Offer popup"
          description="Shown once per visit while live, instead of the regular welcome popup."
          isActive={popupBanner.isActive}
          schedule={popupBanner.schedule}
          onToggle={(isActive) => update("popupBanner", { isActive })}
          onScheduleChange={(schedule) => update("popupBanner", { schedule })}
        >
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <AdminImageSelector
                label="Popup image · 500×500 px"
                newImage={popupBanner.imageUrl}
                previousImage={popupBanner.imageUrl}
                setNewImage={(file) =>
                  file
                    ? handleUploadImage(file)
                    : update("popupBanner", { imageUrl: "" })
                }
              />
            </div>
            <Field label="Link when clicked" hint="e.g. /offers or a full URL">
              <TextInput
                prefix={<FiGift />}
                value={popupBanner.redirectUrl}
                onChange={(redirectUrl) =>
                  update("popupBanner", { redirectUrl })
                }
              />
            </Field>
          </div>
        </OfferCard>
      </div>
    </form>
  );
};

export default OfferSettingsOverview;
