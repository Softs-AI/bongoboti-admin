import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import {
  SingleHomeContent,
  getAdminHomeContentListApi,
} from "@/services/adminBannerBrandAndXategoryServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaRegTrashAlt } from "react-icons/fa";
import { FiEdit, FiImage } from "react-icons/fi";
import { RxDragHandleDots2 } from "react-icons/rx";
import { useNavigate } from "react-router-dom";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { deleteModal } from "../utils/commonModal";
import { handleDeleteImageFromAws } from "../utils/deleteImage";

import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const HomepageContentManageOverview = () => {
  const navigate = useNavigate();
  const [homepages, setHomepages] = useState<SingleHomeContent[]>([]);
  const [hasChanged, setHasChanged] = useState(false);

  const { api, getKey } = getAdminHomeContentListApi();
  const { data, isLoading, refetch } = useQuery(getKey(), api);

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

  const sensors = useSensors(useSensor(PointerSensor));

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

  const SortableCard = ({
    homepage,
    index,
  }: {
    homepage: SingleHomeContent;
    index: number;
  }) => {
    const { attributes, listeners, setNodeRef, transform, transition } =
      useSortable({ id: homepage._id });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
    };

    return (
      <div
        ref={setNodeRef}
        style={style}
        className="group flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:border-gray-200 hover:shadow-md sm:flex-row sm:items-center"
      >
        <div className="flex flex-1 items-center gap-4">
          {/* Drag Handle */}
          <div
            {...listeners}
            {...attributes}
            className="flex h-10 w-7 flex-shrink-0 cursor-grab select-none items-center justify-center rounded-lg text-gray-300 transition hover:bg-gray-100 hover:text-gray-500 active:cursor-grabbing"
            title="Drag to reorder"
          >
            <RxDragHandleDots2 size={20} />
          </div>

          {/* Position */}
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gray-900 text-xs font-bold text-white">
            {index + 1}
          </div>

          {/* Image */}
          <div className="h-16 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
            {homepage.imageUrl ? (
              <img
                src={`${AWS_IMAGE_URL}/${homepage.imageUrl}`}
                alt={homepage.imageAlt || homepage.selectedType}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-gray-300">
                <FiImage size={22} />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-sm font-semibold text-gray-800">
                {homepage.name || homepage.selectedOption}
              </p>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  homepage.selectedType === "brand"
                    ? "bg-purple-50 text-purple-600"
                    : "bg-blue-50 text-blue-600"
                }`}
              >
                {homepage.selectedType}
              </span>
              {homepage.products?.length ? (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600">
                  {homepage.products.length} products
                </span>
              ) : null}
            </div>
            <p className="mt-0.5 truncate text-xs text-gray-400">
              /{homepage.selectedOption}
            </p>
            <p className="mt-1 text-[11px] text-gray-400">
              Created {new Date(homepage.createdAt).toLocaleDateString()} ·
              Updated {new Date(homepage.updatedAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-shrink-0 items-center gap-2 self-end sm:self-center">
          <button
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:border-gray-800 hover:bg-gray-900 hover:text-white"
            onClick={() => navigate(`/homepage/edit/${homepage._id}`)}
          >
            <FiEdit size={13} /> Edit
          </button>
          <button
            className="flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-1.5 text-xs font-medium text-red-500 transition hover:border-red-500 hover:bg-red-500 hover:text-white"
            onClick={() =>
              deleteModal("Homepage Content", () =>
                handleDeleteCategory(homepage._id, homepage.imageUrl),
              )
            }
          >
            <FaRegTrashAlt size={12} /> Delete
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 md:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-800">
            Homepage Content
          </h2>
          <p className="mt-0.5 text-xs text-gray-400">
            Drag the handle to reorder how sections appear on the homepage
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {hasChanged && (
            <button
              onClick={handleUpdateOrder}
              disabled={reorderMutation.isLoading}
              className="rounded-xl bg-green-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:bg-slate-300"
            >
              {reorderMutation.isLoading ? "Updating..." : "Update Order"}
            </button>
          )}
          <button
            onClick={() => navigate("/homepage/create")}
            className="rounded-xl bg-primary px-6 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
          >
            + Add New Content
          </button>
        </div>
      </div>

      {/* Cards */}
      {!isLoading ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={homepages.map((h) => h._id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="flex flex-col gap-3">
              {homepages.map((homepage, idx) => (
                <SortableCard
                  key={homepage._id}
                  homepage={homepage}
                  index={idx}
                />
              ))}
              {!homepages.length && (
                <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-gray-400">
                  <FiImage size={28} />
                  <p className="text-sm">No homepage content yet</p>
                  <button
                    onClick={() => navigate("/homepage/create")}
                    className="mt-1 text-sm font-medium text-primary hover:underline"
                  >
                    Create your first section
                  </button>
                </div>
              )}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <SpinnerLoader />
      )}
    </div>
  );
};

export default HomepageContentManageOverview;