import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
  DndContext,
  DragEndEvent,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  FiCalendar,
  FiEdit2,
  FiHome,
  FiLayers,
  FiPackage,
  FiPlus,
  FiSave,
  FiTag,
  FiTrash2,
} from "react-icons/fi";
import { MdDragIndicator } from "react-icons/md";
import Switch from "react-switch";

import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import { deleteModal } from "@/Components/utils/commonModal";
import {
  deleteSpecialOfferApi,
  getAllSpecialOffersApi,
  reorderSpecialOfferApi,
  updateSpecialOfferApi,
} from "@/services/specialOfferServices";
import { AWS_IMAGE_URL } from "@/environment/environment";
import { HOMEPAGE_OFFER_PRODUCT_LIMIT } from "@/utils/homepageOfferStyles";

const BRAND = "#8a1538";

const bannerSrc = (bannerUrl?: string) =>
  bannerUrl?.startsWith("http") ? bannerUrl : `${AWS_IMAGE_URL}/${bannerUrl}`;

const formatDate = (value?: string) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
  }).format(date);
};

/** Live / Scheduled / Expired from the offer's own window. */
const getSchedule = (offer: any) => {
  const now = Date.now();
  const start = offer.startTime ? new Date(offer.startTime).getTime() : null;
  const end = offer.endTime ? new Date(offer.endTime).getTime() : null;

  if (end && end < now)
    return { label: "Expired", className: "bg-gray-100 text-gray-500 ring-gray-200", dot: "bg-gray-400" };
  if (start && start > now)
    return { label: "Scheduled", className: "bg-sky-50 text-sky-700 ring-sky-200", dot: "bg-sky-500" };
  return {
    label: "Live",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  };
};

/** Compact labelled switch used for the two visibility flags. */
const VisibilityToggle = ({
  label,
  icon,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  icon: React.ReactNode;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <div
    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 transition ${
      checked
        ? "border-[#8a1538]/40 bg-[#8a1538]/[0.06]"
        : "border-gray-200 bg-white"
    } ${disabled ? "opacity-60" : ""}`}
  >
    <span
      className={`flex size-6 shrink-0 items-center justify-center rounded-md text-xs transition ${
        checked ? "bg-[#8a1538] text-white" : "bg-gray-100 text-gray-400"
      }`}
    >
      {icon}
    </span>
    <span className="text-[11px] font-semibold text-gray-700">{label}</span>
    <Switch
      onChange={onChange}
      checked={checked}
      disabled={disabled}
      onColor={BRAND}
      onHandleColor="#ffffff"
      offColor="#e5e7eb"
      offHandleColor="#ffffff"
      handleDiameter={14}
      height={18}
      width={34}
      uncheckedIcon={false}
      checkedIcon={false}
      activeBoxShadow={`0 0 2px 3px ${BRAND}40`}
    />
  </div>
);

// --- Sortable Item with Drag Handle ---
const SortableItem = ({
  offer,
  position,
  navigate,
  handleDeleteOffer,
  handleToggleVisibility,
  pendingField,
}: any) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: offer._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const schedule = getSchedule(offer);
  const start = formatDate(offer.startTime);
  const end = formatDate(offer.endTime);

  // Offers predating these flags have no value stored: homepage defaults to
  // visible, navbar stays opt-in.
  const inHomepage = offer.showInHomepage !== false;
  const inNavbar = offer.showInNavbar === true;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex gap-3 rounded-xl border bg-white p-3 transition ${
        isDragging ? "border-[#8a1538] shadow-lg" : "border-gray-200 shadow-sm"
      }`}
    >
      <button
        type="button"
        {...listeners}
        {...attributes}
        title="Drag to reorder"
        className="mt-1 cursor-grab self-start text-gray-300 transition hover:text-[#8a1538] active:cursor-grabbing"
      >
        <MdDragIndicator className="size-5" />
      </button>

      {offer.bannerUrl ? (
        <img
          src={bannerSrc(offer.bannerUrl)}
          alt={offer.title}
          loading="lazy"
          className="hidden size-20 shrink-0 rounded-lg border border-gray-200 object-cover sm:block"
        />
      ) : (
        <div className="hidden size-20 shrink-0 items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50 text-gray-300 sm:flex">
          <FiTag />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-gray-100 text-[10px] font-bold text-gray-500">
                {position}
              </span>
              <h3 className="truncate text-sm font-bold text-gray-900">
                {offer.title}
              </h3>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${schedule.className}`}
              >
                <span className={`size-1.5 rounded-full ${schedule.dot}`} />
                {schedule.label}
              </span>
            </div>

            <p className="mt-1 line-clamp-1 text-[11px] text-gray-500">
              {offer.description || "No description"}
            </p>

            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                {offer.specialDiscount}% OFF
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
                <FiPackage className="size-2.5" />
                {offer.products.length}{" "}
                {offer.products.length === 1 ? "product" : "products"}
                {offer.products.length > HOMEPAGE_OFFER_PRODUCT_LIMIT
                  ? ` · ${HOMEPAGE_OFFER_PRODUCT_LIMIT} on home`
                  : ""}
              </span>
              {start || end ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
                  <FiCalendar className="size-2.5" />
                  {start ?? "—"} → {end ?? "—"}
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/special-offers/edit/${offer._id}`);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-[11px] font-medium text-gray-600 transition hover:border-[#8a1538]/40 hover:bg-[#8a1538]/10 hover:text-[#8a1538]"
            >
              <FiEdit2 className="size-3" /> Edit
            </button>
            <button
              onClick={() => handleDeleteOffer(offer._id)}
              title="Delete offer"
              className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition hover:bg-rose-50 hover:text-rose-600"
            >
              <FiTrash2 className="size-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-2.5">
          <VisibilityToggle
            label="Homepage"
            icon={<FiHome />}
            checked={inHomepage}
            disabled={pendingField === "showInHomepage"}
            onChange={(checked) =>
              handleToggleVisibility(offer, "showInHomepage", checked)
            }
          />
          <VisibilityToggle
            label="Navbar"
            icon={<FiLayers />}
            checked={inNavbar}
            disabled={pendingField === "showInNavbar"}
            onChange={(checked) =>
              handleToggleVisibility(offer, "showInNavbar", checked)
            }
          />
        </div>
      </div>
    </div>
  );
};

// --- MAIN PAGE ---
const HomepageOfferSectionsPage = () => {
  const navigate = useNavigate();

  const { api: getAllApi, getKey } = getAllSpecialOffersApi();
  const { api: deleteApi } = deleteSpecialOfferApi();
  const { api: reorderApi } = reorderSpecialOfferApi();
  const { api: updateApi } = updateSpecialOfferApi();

  const { data, isLoading, refetch } = useQuery(getKey(), getAllApi);

  const { mutateAsync: removeOfferMutateAsync } = useMutation(deleteApi, {
    onSuccess: () => refetch(),
  });

  const { mutateAsync: reorderMutateAsync, isLoading: isReordering } =
    useMutation(reorderApi, {
      onSuccess: () => {
        toast.success("Offer order updated");
        setHasChanged(false);
        refetch();
      },
    });

  const { mutateAsync: updateOfferMutateAsync } = useMutation(updateApi);

  const [offers, setOffers] = useState<any[]>([]);
  const [hasChanged, setHasChanged] = useState(false);
  /** `${offerId}:${field}` while that one switch is saving. */
  const [pendingToggle, setPendingToggle] = useState<string>("");

  useEffect(() => {
    if (data?.results) {
      setOffers(data.results);
      setHasChanged(false);
    }
  }, [data]);

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = offers.findIndex((o) => o._id === active.id);
      const newIndex = offers.findIndex((o) => o._id === over?.id);

      const newArray = arrayMove(offers, oldIndex, newIndex);
      setOffers(newArray);
      setHasChanged(true);
    }
  };

  const handleUpdateOrder = () => {
    const ids = offers.map((o) => o._id);

    toast.promise(
      reorderMutateAsync({ ids }),
      {
        loading: "Updating order...",
        success: "Order updated successfully",
        error: "Failed to update order",
      },
      { id: "reorder-offers" }
    );
  };

  /**
   * The update endpoint `$set`s only what it is given, so sending one flag
   * leaves the rest of the offer untouched. The row flips immediately and
   * rolls back if the request fails.
   */
  const handleToggleVisibility = async (
    offer: { _id: string },
    field: "showInHomepage" | "showInNavbar",
    checked: boolean
  ) => {
    setPendingToggle(`${offer._id}:${field}`);
    setOffers((previous) =>
      previous.map((item) =>
        item._id === offer._id ? { ...item, [field]: checked } : item
      )
    );

    try {
      await updateOfferMutateAsync({
        data: { [field]: checked },
        id: offer._id,
      });
      toast.success(
        `${field === "showInHomepage" ? "Homepage" : "Navbar"} visibility updated`,
        { id: "offer-visibility" }
      );
      refetch();
    } catch {
      setOffers((previous) =>
        previous.map((item) =>
          item._id === offer._id ? { ...item, [field]: !checked } : item
        )
      );
      toast.error("Failed to update visibility", { id: "offer-visibility" });
    } finally {
      setPendingToggle("");
    }
  };

  const handleDeleteOffer = (id: string) => {
    deleteModal("Home Page Offer", () =>
      toast.promise(
        removeOfferMutateAsync(id),
        {
          success: "Home Page Offer removed successfully",
          error: "Error removing Home Page Offer",
          loading: "Removing Home Page Offer",
        },
        { id: "remove-from-offer" }
      )
    );
  };

  if (isLoading) return <SpinnerLoader />;

  const homepageCount = offers.filter(
    (offer) => offer.showInHomepage !== false
  ).length;
  const navbarCount = offers.filter(
    (offer) => offer.showInNavbar === true
  ).length;

  return (
    <div className="flex flex-col gap-3 pb-8">
      {/* -------------------------------- header -------------------------------- */}
      <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white/95 p-3 shadow-sm backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#8a1538]/10 text-lg text-[#8a1538]">
            <FiTag />
          </span>
          <div>
            <h1 className="text-base font-bold text-gray-900 md:text-lg">
              Special Offers
            </h1>
            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
              <span>{offers.length} total</span>
              <span className="inline-flex items-center gap-1">
                <FiHome className="size-3" /> {homepageCount} on homepage
              </span>
              <span className="inline-flex items-center gap-1">
                <FiLayers className="size-3" /> {navbarCount} in navbar
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasChanged && (
            <button
              onClick={handleUpdateOrder}
              disabled={isReordering}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              <FiSave />
              {isReordering ? "Updating..." : "Save order"}
            </button>
          )}

          <button
            onClick={() => navigate("/special-offers/create")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#8a1538] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            <FiPlus /> Create offer
          </button>
        </div>
      </div>

      {hasChanged ? (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-700 ring-1 ring-amber-200 ring-inset">
          Order changed — save it to apply the new sequence on the storefront.
        </p>
      ) : null}

      {/* --------------------------------- list --------------------------------- */}
      {offers.length ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={offers.map((o) => o._id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="flex flex-col gap-2.5">
              {offers.map((offer, index) => (
                <SortableItem
                  key={offer._id}
                  offer={offer}
                  position={index + 1}
                  navigate={navigate}
                  handleDeleteOffer={handleDeleteOffer}
                  handleToggleVisibility={handleToggleVisibility}
                  pendingField={
                    pendingToggle.startsWith(`${offer._id}:`)
                      ? pendingToggle.split(":")[1]
                      : ""
                  }
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
            <FiTag />
          </span>
          <p className="text-sm font-semibold text-gray-700">No offers yet</p>
          <p className="max-w-xs text-xs text-gray-500">
            Create a special offer to feature discounted products on the
            homepage and in the navbar.
          </p>
          <button
            onClick={() => navigate("/special-offers/create")}
            className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#8a1538] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
          >
            <FiPlus /> Create offer
          </button>
        </div>
      )}
    </div>
  );
};

export default HomepageOfferSectionsPage;
