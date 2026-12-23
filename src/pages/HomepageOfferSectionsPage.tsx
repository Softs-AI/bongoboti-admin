import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiEdit2, FiPlus, FiTag, FiTrash2 } from "react-icons/fi";

import {
  Badge,
  buttonClass,
  CellMain,
  EmptyState,
  ErrorState,
  PageHeader,
  Panel,
  Switch,
  TableSkeleton,
  Thumb,
} from "@/Components/ui";
import { getOfferSchedule } from "@/Components/HomepageContentManage/offerSchedule";
import {
  SortableList,
  SortableRow,
} from "@/Components/HomepageContentManage/SortableList";
import RowActionMenu from "@/Components/ReusableComponents/RowActionMenu/RowActionMenu";
import { SaveBar } from "@/Components/SettingsUI/SettingsUI";
import { deleteModal } from "@/Components/utils/commonModal";
import {
  deleteSpecialOfferApi,
  getAllSpecialOffersApi,
  reorderSpecialOfferApi,
  Result as SpecialOffer,
  updateSpecialOfferApi,
} from "@/services/specialOfferServices";
import { HOMEPAGE_OFFER_PRODUCT_LIMIT } from "@/utils/homepageOfferStyles";

type VisibilityField = "showInHomepage" | "showInNavbar";

const formatDate = (value?: string) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
  }).format(date);
};

const OfferRow = ({
  offer,
  position,
  pendingField,
  onDelete,
  onToggle,
}: {
  offer: SpecialOffer;
  position: number;
  /** The switch that is saving, or "". */
  pendingField: string;
  onDelete: () => void;
  onToggle: (field: VisibilityField, checked: boolean) => void;
}) => {
  const schedule = getOfferSchedule(offer.startTime, offer.endTime);
  const start = formatDate(offer.startTime);
  const end = formatDate(offer.endTime);
  const productCount = offer.products.length;
  const editUrl = `/special-offers/edit/${offer._id}`;

  return (
    <SortableRow id={offer._id} name={offer.title} position={position}>
      <Thumb src={offer.bannerUrl} className="h-16 w-24 max-sm:hidden" />
      <div className="flex min-w-0 flex-1 flex-col gap-x-8 gap-y-3 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <CellMain
            className="max-w-none"
            title={offer.title}
            to={editUrl}
            aside={
              <Badge dot tone={schedule.tone}>
                {schedule.label}
              </Badge>
            }
            meta={offer.description || "No description"}
          />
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
                {start ?? "–"} to {end ?? "–"}
              </span>
            ) : null}
          </p>
        </div>

        {/* Offers predating these flags have no value stored: homepage defaults
            to visible, navbar stays opt-in. */}
        <div className="flex w-36 shrink-0 flex-col gap-y-2">
          <Switch
            placement="end"
            label={<span className="text-ui font-normal">Homepage</span>}
            checked={offer.showInHomepage !== false}
            disabled={pendingField === "showInHomepage"}
            onChange={(checked) => onToggle("showInHomepage", checked)}
          />
          <Switch
            placement="end"
            label={<span className="text-ui font-normal">Navbar</span>}
            checked={offer.showInNavbar === true}
            disabled={pendingField === "showInNavbar"}
            onChange={(checked) => onToggle("showInNavbar", checked)}
          />
        </div>
      </div>
      <RowActionMenu
        label={`Actions for ${offer.title}`}
        groups={[
          [{ key: "edit", label: "Edit", icon: <FiEdit2 />, to: editUrl }],
          [
            {
              key: "delete",
              label: "Delete",
              icon: <FiTrash2 />,
              danger: true,
              onClick: onDelete,
            },
          ],
        ]}
      />
    </SortableRow>
  );
};

const HomepageOfferSectionsPage = () => {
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

  const [offers, setOffers] = useState<SpecialOffer[]>([]);
  const [hasChanged, setHasChanged] = useState(false);
  /** `${offerId}:${field}` while that one switch is saving. */
  const [pendingToggle, setPendingToggle] = useState<string>("");

  useEffect(() => {
    if (data?.results) {
      setOffers(data.results);
      setHasChanged(false);
    }
  }, [data]);

  const handleUpdateOrder = () => {
    const ids = offers.map((o) => o._id);

    toast.promise(
      reorderMutateAsync({ ids }),
      {
        loading: "Updating order...",
        success: "Order updated successfully",
        error: "Failed to update order",
      },
      { id: "reorder-offers" },
    );
  };

  /**
   * The update endpoint `$set`s only what it is given, so sending one flag
   * leaves the rest of the offer untouched. The row flips immediately and
   * rolls back if the request fails.
   */
  const handleToggleVisibility = async (
    offer: { _id: string },
    field: VisibilityField,
    checked: boolean,
  ) => {
    setPendingToggle(`${offer._id}:${field}`);
    setOffers((previous) =>
      previous.map((item) =>
        item._id === offer._id ? { ...item, [field]: checked } : item,
      ),
    );

    try {
      await updateOfferMutateAsync({
        data: { [field]: checked },
        id: offer._id,
      });
      toast.success(
        `${field === "showInHomepage" ? "Homepage" : "Navbar"} visibility updated`,
        { id: "offer-visibility" },
      );
      refetch();
    } catch {
      setOffers((previous) =>
        previous.map((item) =>
          item._id === offer._id ? { ...item, [field]: !checked } : item,
        ),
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
        { id: "remove-from-offer" },
      ),
    );
  };

  const homepageCount = offers.filter(
    (offer) => offer.showInHomepage !== false,
  ).length;
  const navbarCount = offers.filter(
    (offer) => offer.showInNavbar === true,
  ).length;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        handleUpdateOrder();
      }}
    >
      <PageHeader
        title="Special offers"
        count={isLoading || isError ? undefined : offers.length}
        description={`${
          isLoading || isError
            ? ""
            : `${homepageCount} on the homepage, ${navbarCount} in the navbar. `
        }Drag a row by its handle to move it.`}
        actions={
          <Link
            to="/special-offers/create"
            className={buttonClass(hasChanged ? "secondary" : "primary")}
          >
            <FiPlus aria-hidden /> Create offer
          </Link>
        }
      />

      <Panel flush className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={6} />
        ) : isError ? (
          <ErrorState
            message="Offers could not be loaded."
            onRetry={() => refetch()}
          />
        ) : offers.length ? (
          <SortableList
            items={offers}
            label="Special offers"
            onReorder={(items) => {
              setOffers(items);
              setHasChanged(true);
            }}
          >
            {offers.map((offer, index) => (
              <OfferRow
                key={offer._id}
                offer={offer}
                position={index + 1}
                onDelete={() => handleDeleteOffer(offer._id)}
                onToggle={(field, checked) =>
                  handleToggleVisibility(offer, field, checked)
                }
                pendingField={
                  pendingToggle.startsWith(`${offer._id}:`)
                    ? pendingToggle.split(":")[1]
                    : ""
                }
              />
            ))}
          </SortableList>
        ) : (
          <EmptyState
            icon={<FiTag />}
            title="No offers yet"
            message="Create a special offer to feature discounted products on the homepage and in the navbar."
          />
        )}
      </Panel>

      <SaveBar
        isDirty={hasChanged}
        isSaving={isReordering}
        onDiscard={() => {
          setOffers(data?.results ?? []);
          setHasChanged(false);
        }}
      />
    </form>
  );
};

export default HomepageOfferSectionsPage;
