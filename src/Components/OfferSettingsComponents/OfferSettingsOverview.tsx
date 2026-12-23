import AdminImageSelector from "@/Components/ReusableComponents/AdminImageSelector";
import {
  SaveBar,
  SectionNav,
  SettingsCard,
} from "@/Components/SettingsUI/SettingsUI";
import {
  Badge,
  CurrencyField,
  ErrorState,
  Panel,
  NumberField,
  SelectField,
  Skeleton,
  Switch,
  TextField,
} from "@/Components/ui";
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
import { ChangeEvent, FormEvent, ReactNode, useState } from "react";
import toast from "react-hot-toast";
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

const SECTIONS = [
  { id: "flat-discount", label: "Flat discount" },
  { id: "free-delivery", label: "Free delivery" },
  { id: "cart-discount", label: "Cart amount discount" },
  { id: "offer-popup", label: "Offer popup" },
];

const toAmount = (event: ChangeEvent<HTMLInputElement>) =>
  Math.max(0, Number(event.target.value) || 0);

const unitOf = (type: OfferDiscountType) => (type === "PERCENT" ? "%" : "৳");

/** Whether the offer is showing on the storefront right now. */
const StatusPill = ({
  isActive,
  schedule,
}: {
  isActive: boolean;
  schedule: OfferSchedule;
}) => {
  if (!isActive) return <Badge>Off</Badge>;
  return isScheduleActive(schedule) ? (
    <Badge tone="success" dot>
      Live now
    </Badge>
  ) : (
    <Badge tone="warning" dot>
      Scheduled
    </Badge>
  );
};

/** One offer: header with status and on/off switch, fields, then schedule. */
const OfferCard = ({
  id,
  title,
  description,
  isActive,
  schedule,
  onToggle,
  onScheduleChange,
  children,
}: {
  id: string;
  title: string;
  description: string;
  isActive: boolean;
  schedule: OfferSchedule;
  onToggle: (value: boolean) => void;
  onScheduleChange: (schedule: OfferSchedule) => void;
  children: ReactNode;
}) => (
  <SettingsCard
    id={id}
    title={title}
    description={description}
    action={
      <div className="flex items-center gap-3">
        <StatusPill isActive={isActive} schedule={schedule} />
        <Switch
          checked={isActive}
          onChange={onToggle}
          aria-label={`Turn ${title} on or off`}
        />
      </div>
    }
  >
    <div>{children}</div>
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
  const { isLoading, isError, refetch } = useQuery(getKey(), api, {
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

  const handleSubmit = async (e: FormEvent) => {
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
      <div
        role="status"
        aria-label="Loading"
        className="grid grid-cols-1 gap-6 lg:grid-cols-[11rem_minmax(0,1fr)]"
      >
        <Skeleton className="hidden h-32 w-full lg:block" />
        <div className="max-w-4xl space-y-5">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  }

  // Saving over offers that were never read would reset them.
  if (isError) {
    return (
      <Panel flush>
        <ErrorState message="Offers could not be loaded." onRetry={() => refetch()} />
      </Panel>
    );
  }

  const { flatDiscount, freeDelivery, cartDiscount, popupBanner } = offers;
  const flatPreview =
    flatDiscount.discountType === "PERCENT"
      ? `${flatDiscount.value}% OFF`
      : `৳${flatDiscount.value} OFF`;

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[11rem_minmax(0,1fr)]">
        {/* The wrapper fills the row, which gives the sticky nav room to move. */}
        <div className="hidden lg:block">
          <SectionNav sections={SECTIONS} />
        </div>

        <div className="max-w-4xl min-w-0 space-y-5">
          <p className="text-ui text-gray-500">
            These offers apply to website checkout. Admin and landing page
            orders aren't affected.
          </p>

          <OfferCard
            id="flat-discount"
            title="Flat discount"
            description="Extra discount on every product, with a badge on product cards."
            isActive={flatDiscount.isActive}
            schedule={flatDiscount.schedule}
            onToggle={(isActive) => update("flatDiscount", { isActive })}
            onScheduleChange={(schedule) =>
              update("flatDiscount", { schedule })
            }
          >
            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-3">
              <TextField
                label="Badge text"
                placeholder="e.g. 11.11, Friday Deal"
                value={flatDiscount.label}
                maxLength={20}
                onChange={(event) =>
                  update("flatDiscount", { label: event.target.value })
                }
              />
              <SelectField
                label="Discount type"
                value={flatDiscount.discountType}
                options={DISCOUNT_TYPES}
                onChange={(event) =>
                  update("flatDiscount", {
                    discountType: event.target.value as OfferDiscountType,
                  })
                }
              />
              <NumberField
                label={
                  flatDiscount.discountType === "PERCENT"
                    ? "Discount"
                    : "Discount per item"
                }
                min={0}
                trailing={unitOf(flatDiscount.discountType)}
                value={flatDiscount.value}
                onChange={(event) =>
                  update("flatDiscount", { value: toAmount(event) })
                }
              />
            </div>
            <p className="mt-4 flex flex-wrap items-center gap-2 text-xs text-gray-500">
              Card badge:
              <span className="rounded-sm bg-red-600 px-1.5 py-0.5 font-medium text-white">
                {flatDiscount.label || "Offer"}
              </span>
              <span className="font-medium text-gray-900">{flatPreview}</span>
            </p>
          </OfferCard>

          <OfferCard
            id="free-delivery"
            title="Free delivery"
            description="Delivery becomes free once the cart reaches a minimum amount."
            isActive={freeDelivery.isActive}
            schedule={freeDelivery.schedule}
            onToggle={(isActive) => update("freeDelivery", { isActive })}
            onScheduleChange={(schedule) =>
              update("freeDelivery", { schedule })
            }
          >
            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
              <TextField
                label="Label"
                helper="Shown in the cart"
                value={freeDelivery.label}
                onChange={(event) =>
                  update("freeDelivery", { label: event.target.value })
                }
                placeholder="Free Delivery"
              />
              <CurrencyField
                label="Minimum cart amount"
                helper="0 makes delivery free on every order"
                min={0}
                value={freeDelivery.minCartAmount}
                onChange={(event) =>
                  update("freeDelivery", { minCartAmount: toAmount(event) })
                }
              />
            </div>
          </OfferCard>

          <OfferCard
            id="cart-discount"
            title="Cart amount discount"
            description="Extra discount once the cart reaches a minimum amount."
            isActive={cartDiscount.isActive}
            schedule={cartDiscount.schedule}
            onToggle={(isActive) => update("cartDiscount", { isActive })}
            onScheduleChange={(schedule) =>
              update("cartDiscount", { schedule })
            }
          >
            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-6">
              <TextField
                label="Label"
                helper="Shown in the cart"
                className="sm:col-span-3"
                value={cartDiscount.label}
                onChange={(event) =>
                  update("cartDiscount", { label: event.target.value })
                }
                placeholder="Mega Saver"
              />
              <CurrencyField
                label="Minimum cart amount"
                className="sm:col-span-3"
                min={0}
                value={cartDiscount.minCartAmount}
                onChange={(event) =>
                  update("cartDiscount", { minCartAmount: toAmount(event) })
                }
              />
              <SelectField
                label="Discount type"
                className="sm:col-span-2"
                value={cartDiscount.discountType}
                options={DISCOUNT_TYPES}
                onChange={(event) =>
                  update("cartDiscount", {
                    discountType: event.target.value as OfferDiscountType,
                  })
                }
              />
              <NumberField
                label="Discount"
                className="sm:col-span-2"
                min={0}
                trailing={unitOf(cartDiscount.discountType)}
                value={cartDiscount.value}
                onChange={(event) =>
                  update("cartDiscount", { value: toAmount(event) })
                }
              />
              {cartDiscount.discountType === "PERCENT" ? (
                <CurrencyField
                  label="Maximum discount"
                  helper="0 means no limit"
                  className="sm:col-span-2"
                  min={0}
                  value={cartDiscount.maxDiscount}
                  onChange={(event) =>
                    update("cartDiscount", { maxDiscount: toAmount(event) })
                  }
                />
              ) : null}
            </div>
          </OfferCard>

          <OfferCard
            id="offer-popup"
            title="Offer popup"
            description="Shown once per visit while live, instead of the regular welcome popup."
            isActive={popupBanner.isActive}
            schedule={popupBanner.schedule}
            onToggle={(isActive) => update("popupBanner", { isActive })}
            onScheduleChange={(schedule) => update("popupBanner", { schedule })}
          >
            <div className="grid grid-cols-1 items-start gap-x-6 gap-y-5 sm:grid-cols-[10rem_minmax(0,1fr)]">
              <AdminImageSelector
                label="Image, 500×500 px"
                newImage={popupBanner.imageUrl}
                previousImage={popupBanner.imageUrl}
                setNewImage={(file) =>
                  file
                    ? handleUploadImage(file)
                    : update("popupBanner", { imageUrl: "" })
                }
              />
              <TextField
                label="Link when clicked"
                helper="e.g. /offers or a full URL"
                value={popupBanner.redirectUrl}
                onChange={(event) =>
                  update("popupBanner", { redirectUrl: event.target.value })
                }
              />
            </div>
          </OfferCard>

          <SaveBar
            isDirty={isDirty}
            isSaving={saving}
            onDiscard={() => setOffers(savedOffers)}
          />
        </div>
      </div>
    </form>
  );
};

export default OfferSettingsOverview;
