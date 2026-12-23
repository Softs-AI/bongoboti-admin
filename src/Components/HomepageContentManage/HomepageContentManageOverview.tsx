import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  SingleHomeContent,
  getAdminHomeContentListApi,
} from "@/services/adminBannerBrandAndXategoryServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiImage, FiPlus, FiTrash2 } from "react-icons/fi";
import {
  Badge,
  buttonClass,
  CellMain,
  EmptyState,
  ErrorState,
  PageHeader,
  Panel,
  TableSkeleton,
  Thumb,
} from "../ui";
import { Link } from "react-router-dom";
import RowActionMenu from "../ReusableComponents/RowActionMenu/RowActionMenu";
import { SaveBar } from "../SettingsUI/SettingsUI";
import { deleteModal } from "../utils/commonModal";
import { handleDeleteImageFromAws } from "../utils/deleteImage";

import { SortableList, SortableRow } from "./SortableList";

const DAY = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const byOrder = (sections: SingleHomeContent[]) =>
  [...sections].sort((a, b) => a.order - b.order);

const HomepageSection = ({
  homepage,
  position,
  onDelete,
}: {
  homepage: SingleHomeContent;
  position: number;
  onDelete: () => void;
}) => {
  const name = homepage.name || homepage.selectedOption;
  const editUrl = `/homepage/edit/${homepage._id}`;
  const productCount = homepage.products?.length ?? 0;

  return (
    <SortableRow id={homepage._id} name={name} position={position}>
      <Thumb src={homepage.imageUrl} className="h-12 w-16 max-sm:hidden" />
      <div className="grid min-w-0 flex-1 gap-x-6 gap-y-1 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <CellMain
          className="max-w-none"
          title={name}
          to={editUrl}
          aside={<Badge className="capitalize">{homepage.selectedType}</Badge>}
          meta={`/${homepage.selectedOption}${
            productCount
              ? `, ${productCount} product${productCount === 1 ? "" : "s"}`
              : ""
          }`}
        />
        <p className="flex flex-wrap gap-x-3 text-xs text-gray-500 tabular-nums lg:flex-col lg:text-right">
          <span>Created {DAY.format(new Date(homepage.createdAt))}</span>
          <span>Updated {DAY.format(new Date(homepage.updatedAt))}</span>
        </p>
      </div>
      <RowActionMenu
        label={`Actions for ${name}`}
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

const HomepageContentManageOverview = () => {
  const [homepages, setHomepages] = useState<SingleHomeContent[]>([]);
  const [hasChanged, setHasChanged] = useState(false);

  const { api, getKey } = getAdminHomeContentListApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api);

  const reorderMutation = useMutation(
    (ids: string[]) =>
      axios.post(`${BASE_URL_ADMIN}/homepage/reorder`, { ids }),
    {
      onSuccess: () => {
        toast.success("Homepage order updated successfully");
        setHasChanged(false);
        refetch();
      },
      onError: () => toast.error("Failed to update order"),
    },
  );

  useEffect(() => {
    if (data?.results) {
      setHomepages(byOrder(data.results));
      setHasChanged(false);
    }
  }, [data]);

  const handleUpdateOrder = () => {
    const ids = homepages.map((item) => item._id);
    reorderMutation.mutate(ids);
  };

  const handleDeleteCategory = async (id: string, imageUrl: string) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/homepage/delete/${id}`);
      if (imageUrl) await handleDeleteImageFromAws(imageUrl);
      toast.success("Category deleted successfully");
      refetch();
    } catch {
      toast.error("Error deleting category");
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        handleUpdateOrder();
      }}
    >
      <PageHeader
        title="Homepage content"
        count={isLoading || isError ? undefined : homepages.length}
        description="Sections appear on the homepage in this order. Drag a row by its handle to move it."
        actions={
          <Link
            to="/homepage/create"
            className={buttonClass(hasChanged ? "secondary" : "primary")}
          >
            <FiPlus aria-hidden /> Add section
          </Link>
        }
      />

      <Panel flush className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={6} />
        ) : isError ? (
          <ErrorState
            message="Homepage sections could not be loaded."
            onRetry={() => refetch()}
          />
        ) : homepages.length ? (
          <SortableList
            items={homepages}
            label="Homepage sections"
            onReorder={(items) => {
              setHomepages(items);
              setHasChanged(true);
            }}
          >
            {homepages.map((homepage, index) => (
              <HomepageSection
                key={homepage._id}
                homepage={homepage}
                position={index + 1}
                onDelete={() =>
                  deleteModal("Homepage section", () =>
                    handleDeleteCategory(homepage._id, homepage.imageUrl),
                  )
                }
              />
            ))}
          </SortableList>
        ) : (
          <EmptyState
            icon={<FiImage />}
            title="No homepage sections yet"
            message="A section features products from one category or brand."
          />
        )}
      </Panel>

      <SaveBar
        isDirty={hasChanged}
        isSaving={reorderMutation.isLoading}
        onDiscard={() => {
          setHomepages(byOrder(data?.results ?? []));
          setHasChanged(false);
        }}
      />
    </form>
  );
};

export default HomepageContentManageOverview;
