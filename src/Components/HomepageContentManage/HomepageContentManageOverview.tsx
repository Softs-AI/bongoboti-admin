import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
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
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
} from "../ui";
import { RxDragHandleDots2 } from "react-icons/rx";
import { useNavigate } from "react-router-dom";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { deleteModal } from "../utils/commonModal";
import { handleDeleteImageFromAws } from "../utils/deleteImage";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const SortableSection = ({
  homepage,
  position,
  onEdit,
  onDelete,
}: {
  homepage: SingleHomeContent;
  position: number;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: homepage._id });
  const name = homepage.name || homepage.selectedOption;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`m-0 flex items-center gap-3 bg-surface py-2.5 pr-3 pl-1.5 ${
        isDragging ? "relative z-10 shadow-popover" : ""
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${name}`}
        title="Drag to reorder"
        className="flex h-10 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-gray-400 transition-colors hover:text-gray-900 active:cursor-grabbing"
      >
        <RxDragHandleDots2 aria-hidden size={18} />
      </button>
      <span className="w-5 shrink-0 text-right text-sm text-gray-500 tabular-nums">
        {position}
      </span>

      <div className="hidden h-12 w-16 shrink-0 overflow-hidden rounded-md border border-line bg-gray-50 sm:block">
        {homepage.imageUrl ? (
          <img
            src={`${AWS_IMAGE_URL}/${homepage.imageUrl}`}
            alt={homepage.imageAlt || ""}
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-gray-400">
            <FiImage aria-hidden className="size-4" />
          </span>
        )}
      </div>

      <div className="grid min-w-0 flex-1 gap-x-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="min-w-0">
          <p className="flex min-w-0 items-center gap-2 text-sm font-medium text-gray-900">
            <span className="truncate" title={name}>
              {name}
            </span>
            <Badge className="capitalize">{homepage.selectedType}</Badge>
          </p>
          <p className="truncate text-xs text-gray-500">
            /{homepage.selectedOption}
            {homepage.products?.length
              ? `, ${homepage.products.length} products`
              : ""}
          </p>
        </div>
        <p className="flex flex-wrap gap-x-3 text-xs text-gray-500 tabular-nums lg:flex-col lg:text-right">
          <span>
            Created {new Date(homepage.createdAt).toLocaleDateString()}
          </span>
          <span>
            Updated {new Date(homepage.updatedAt).toLocaleDateString()}
          </span>
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        <IconButton label={`Edit ${name}`} onClick={onEdit}>
          <FiEdit2 className="size-3.5" />
        </IconButton>
        <IconButton label={`Delete ${name}`} tone="danger" onClick={onDelete}>
          <FiTrash2 className="size-3.5" />
        </IconButton>
      </div>
    </li>
  );
};

const HomepageContentManageOverview = () => {
  const navigate = useNavigate();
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
      setHomepages(data.results.sort((a, b) => a.order - b.order));
      setHasChanged(false);
    }
  }, [data]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id !== over.id) {
      const oldIndex = homepages.findIndex((item) => item._id === active.id);
      const newIndex = homepages.findIndex((item) => item._id === over.id);
      const newArray = arrayMove(homepages, oldIndex, newIndex);
      setHomepages(newArray);
      setHasChanged(true);
    }
  };

  const handleUpdateOrder = () => {
    const ids = homepages.map((item) => item._id);
    reorderMutation.mutate(ids);
  };

  const handleDeleteCategory = async (id: string, imageUrl: string) => {
    try {
      await axios.delete(`${BASE_URL_ADMIN}/homepage/delete/${id}`);
      imageUrl && (await handleDeleteImageFromAws(imageUrl));
      toast.success("Category deleted successfully");
      refetch();
    } catch {
      toast.error("Error deleting category");
    }
  };

  return (
    <div>
      <PageHeader
        title="Homepage content"
        count={
          isLoading || isError
            ? undefined
            : `${homepages.length} ${homepages.length === 1 ? "section" : "sections"}`
        }
        description={
          homepages.length > 1
            ? "Sections appear on the homepage in this order. Drag a row by its handle to move it."
            : undefined
        }
        actions={
          <>
            {hasChanged ? (
              <Button
                variant="primary"
                loading={reorderMutation.isLoading}
                onClick={handleUpdateOrder}
              >
                Save order
              </Button>
            ) : null}
            <Button
              variant={hasChanged ? "secondary" : "primary"}
              icon={<FiPlus />}
              onClick={() => navigate("/homepage/create")}
            >
              Add section
            </Button>
          </>
        }
      />

      {isLoading ? (
        <SpinnerLoader />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : homepages.length ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={homepages.map((h) => h._id)}
            strategy={verticalListSortingStrategy}
          >
            <ol className="m-0 list-none divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
              {homepages.map((homepage, index) => (
                <SortableSection
                  key={homepage._id}
                  homepage={homepage}
                  position={index + 1}
                  onEdit={() => navigate(`/homepage/edit/${homepage._id}`)}
                  onDelete={() =>
                    deleteModal("Homepage section", () =>
                      handleDeleteCategory(homepage._id, homepage.imageUrl),
                    )
                  }
                />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="rounded-lg border border-line bg-surface">
          <EmptyState
            icon={<FiImage />}
            title="No homepage sections yet"
            message="A section features products from one category or brand."
            action={
              <Button onClick={() => navigate("/homepage/create")}>
                Create the first section
              </Button>
            }
          />
        </div>
      )}
    </div>
  );
};

export default HomepageContentManageOverview;
