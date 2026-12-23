import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
  DndContext,
  DragEndEvent,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FiEdit2, FiPlus, FiTag, FiTrash2 } from "react-icons/fi";
import { MdDragIndicator } from "react-icons/md";
import Switch from "react-switch";

import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  Tone,
} from "@/Components/ui";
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

// react-switch needs a hex value (brand-600).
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
const getSchedule = (offer: any): { label: string; tone: Tone } => {
  const now = Date.now();
  const start = offer.startTime ? new Date(offer.startTime).getTime() : null;
  const end = offer.endTime ? new Date(offer.endTime).getTime() : null;

  if (end && end < now) return { label: "Expired", tone: "neutral" };
  if (start && start > now) return { label: "Scheduled", tone: "info" };
  return { label: "Live", tone: "success" };
};

/** Labelled switch used for the two visibility flags. */
const VisibilityToggle = ({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <label
    className={`flex items-center justify-between gap-3 text-xs text-gray-700 ${
      disabled ? "opacity-60" : "cursor-pointer"
    }`}
  >
    {label}
    <Switch
      onChange={onChange}
      checked={checked}
      disabled={disabled}
      onColor={BRAND}
      onHandleColor="#ffffff"
      offColor="#d1d5db"
      offHandleColor="#ffffff"
      handleDiameter={14}
      height={18}
      width={32}
      uncheckedIcon={false}
      checkedIcon={false}
      activeBoxShadow={`0 0 0 3px ${BRAND}40`}
    />
  </label>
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

  const productCount = offer.products.length;

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`m-0 flex gap-3 bg-surface py-3 pr-3 pl-1.5 ${
        isDragging ? "relative z-10 shadow-popover" : ""
      }`}
    >
      <div className="flex shrink-0 items-center gap-2 self-start sm:h-16">
        <button
          type="button"
          {...listeners}
          {...attributes}
          aria-label={`Reorder ${offer.title}`}
          title="Drag to reorder"
          className="flex h-10 w-6 cursor-grab touch-none items-center justify-center rounded-md text-gray-400 transition-colors hover:text-gray-900 active:cursor-grabbing"
        >
          <MdDragIndicator aria-hidden className="size-4.5" />
        </button>
        <span className="w-4 text-right text-sm text-gray-500 tabular-nums">
          {position}
        </span>
      </div>

      {offer.bannerUrl ? (
        <img
          src={bannerSrc(offer.bannerUrl)}
          alt=""
          loading="lazy"
          className="hidden h-16 w-24 shrink-0 rounded-md border border-line object-cover sm:block"
        />
      ) : (
        <span className="hidden h-16 w-24 shrink-0 items-center justify-center rounded-md border border-line bg-gray-50 text-gray-400 sm:flex">
          <FiTag aria-hidden />
        </span>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-x-8 gap-y-3 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <h2
              className="truncate text-sm font-medium text-gray-900"
              title={offer.title}
            >
              {offer.title}
            </h2>
            <Badge dot tone={schedule.tone}>
              {schedule.label}
            </Badge>
          </div>
          <p className="line-clamp-1 text-xs text-gray-500">
            {offer.description || "No description"}
          </p>
          <p className="mt-1 flex flex-wrap gap-x-4 text-xs text-gray-500 tabular-nums">
            <span className="font-medium text-gray-900">
              {offer.specialDiscount}% off
            </span>
            <span>
              {productCount} {productCount === 1 ? "product" : "products"}
              {productCount > HOMEPAGE_OFFER_PRODUCT_LIMIT
                ? ` (${HOMEPAGE_OFFER_PRODUCT_LIMIT} on homepage)`
                : ""}
            </span>
            {start || end ? (
              <span>
                {start ?? "—"} to {end ?? "—"}
              </span>
            ) : null}
          </p>
        </div>

        <div className="flex shrink-0 gap-x-6 gap-y-2 lg:w-32 lg:flex-col">
          <VisibilityToggle
            label="Homepage"
            checked={inHomepage}
            disabled={pendingField === "showInHomepage"}
            onChange={(checked) =>
              handleToggleVisibility(offer, "showInHomepage", checked)
            }
          />
          <VisibilityToggle
            label="Navbar"
            checked={inNavbar}
            disabled={pendingField === "showInNavbar"}
            onChange={(checked) =>
              handleToggleVisibility(offer, "showInNavbar", checked)
            }
          />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5 self-start sm:h-16">
        <IconButton
          label={`Edit ${offer.title}`}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/special-offers/edit/${offer._id}`);
          }}
        >
          <FiEdit2 className="size-3.5" />
        </IconButton>
        <IconButton
          label={`Delete ${offer.title}`}
          tone="danger"
          onClick={() => handleDeleteOffer(offer._id)}
        >
          <FiTrash2 className="size-3.5" />
        </IconButton>
      </div>
    </li>
  );
};

// --- MAIN PAGE ---
const HomepageOfferSectionsPage = () => {
  const navigate = useNavigate();

  const { api: getAllApi, getKey } = getAllSpecialOffersApi();
  const { api: deleteApi } = deleteSpecialOfferApi();
  const { api: reorderApi } = reorderSpecialOfferApi();
  const { api: updateApi } = updateSpecialOfferApi();

  const { data, isLoading, isError, refetch } = useQuery(getKey(), getAllApi);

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

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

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
    deleteModal("Special offer", () =>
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
    <div>
      <PageHeader
        title="Special offers"
        count={`${offers.length} total, ${homepageCount} on homepage, ${navbarCount} in navbar`}
        description={
          hasChanged
            ? "The order changed. Save it to update the storefront."
            : offers.length > 1
              ? "Offers appear in this order. Drag a row by its handle to move it."
              : undefined
        }
        actions={
          <>
            {hasChanged ? (
              <Button
                variant="primary"
                loading={isReordering}
                onClick={handleUpdateOrder}
              >
                Save order
              </Button>
            ) : null}
            <Button
              variant={hasChanged ? "secondary" : "primary"}
              icon={<FiPlus />}
              onClick={() => navigate("/special-offers/create")}
            >
              Create offer
            </Button>
          </>
        }
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : offers.length ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={offers.map((o) => o._id)}
            strategy={verticalListSortingStrategy}
          >
            <ol className="m-0 list-none divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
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
            </ol>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="rounded-lg border border-line bg-surface">
          <EmptyState
            icon={<FiTag />}
            title="No offers yet"
            message="Create a special offer to feature discounted products on the homepage and in the navbar."
            action={
              <Button onClick={() => navigate("/special-offers/create")}>
                Create offer
              </Button>
            }
          />
        </div>
      )}
    </div>
  );
};

export default HomepageOfferSectionsPage;
