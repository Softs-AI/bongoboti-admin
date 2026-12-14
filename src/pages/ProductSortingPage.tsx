import CustomDropdown from "@/Components/ReusableComponents/CustomDropdown/CustomDropdown";
import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import { AWS_IMAGE_URL } from "@/environment/environment";
import {
  SingleBrand,
  SingleCategory,
  getAdminBrandsListApi,
  getAdminCategoryListApi,
} from "@/services/adminBannerBrandAndXategoryServices";
import {
  adminBulkUpdateProductSerialApi,
  getAdminProductListApi,
} from "@/services/adminProductsServices";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiImage } from "react-icons/fi";
import { RxDragHandleDots2 } from "react-icons/rx";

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

const MAX_PRODUCTS = 300;

type SortType = "brand" | "category";

const SortableProductRow = ({
  product,
  index,
  total,
  onMove,
}: {
  product: AdminSingleProductType;
  index: number;
  total: number;
  onMove: (productId: string, newIndex: number) => void;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: product._id });

  const [positionValue, setPositionValue] = useState(String(index + 1));

  useEffect(() => {
    setPositionValue(String(index + 1));
  }, [index]);

  const commitPosition = () => {
    const parsed = Number(positionValue);
    if (!positionValue || Number.isNaN(parsed)) {
      return setPositionValue(String(index + 1));
    }
    const newIndex = Math.min(Math.max(Math.round(parsed), 1), total) - 1;
    if (newIndex !== index) {
      onMove(product._id, newIndex);
    } else {
      setPositionValue(String(index + 1));
    }
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-3 shadow-sm transition hover:border-gray-200 hover:shadow-md"
    >
      {/* Drag Handle */}
      <div
        {...listeners}
        {...attributes}
        className="flex h-9 w-6 flex-shrink-0 cursor-grab select-none items-center justify-center rounded-lg text-gray-300 transition hover:bg-gray-100 hover:text-gray-500 active:cursor-grabbing"
        title="Drag to reorder"
      >
        <RxDragHandleDots2 size={18} />
      </div>

      {/* Serial Number (editable — type a position & press Enter) */}
      <input
        type="number"
        min={1}
        max={total}
        value={positionValue}
        onChange={(e) => setPositionValue(e.target.value)}
        onBlur={commitPosition}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        title="Type a serial number and press Enter to move"
        className="h-9 w-14 flex-shrink-0 rounded-lg border border-gray-200 bg-gray-50 text-center text-xs font-bold text-gray-800 outline-none transition focus:border-black focus:bg-white focus:ring-2 focus:ring-black/10 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />

      {/* Image */}
      <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
        {product.mainImageUrl ? (
          <img
            src={`${AWS_IMAGE_URL}/${product.mainImageUrl}`}
            alt={product.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-300">
            <FiImage size={18} />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-800">
          {product.name}
        </p>
        <p className="mt-0.5 truncate text-[11px] text-gray-400">
          SKU: {product.id} · {product.brand} · {product.productCategory}
        </p>
      </div>

      {/* Price */}
      <p className="flex-shrink-0 text-sm font-semibold text-gray-700">
        ৳ {product.price}
      </p>
    </div>
  );
};

const ProductSortingPage = () => {
  /* -------------------- STATES -------------------- */

  const [sortType, setSortType] = useState<SortType>("category");
  const [selectedSlug, setSelectedSlug] = useState("");
  const [sortedProducts, setSortedProducts] = useState<
    AdminSingleProductType[]
  >([]);
  const [hasChanged, setHasChanged] = useState(false);

  /* -------------------- BRANDS & CATEGORIES -------------------- */

  const { api: getBrandsApi, getKey: getBrandsKey } = getAdminBrandsListApi();
  const { data: brands } = useQuery(getBrandsKey(), getBrandsApi, {
    refetchOnWindowFocus: false,
  });

  const { api: getCategoriesApi, getKey: getCategoriesKey } =
    getAdminCategoryListApi({ categoryType: "product" });
  const { data: categories } = useQuery(getCategoriesKey(), getCategoriesApi, {
    refetchOnWindowFocus: false,
  });

  const options =
    sortType === "brand"
      ? (brands?.results?.map((single: SingleBrand) => ({
          label: single.name,
          value: single.slug,
        })) ?? [])
      : (categories?.results?.map((single: SingleCategory) => ({
          label: single.name,
          value: single.slug,
        })) ?? []);

  const selectedLabel = options.find(
    (option: { value: string }) => option.value === selectedSlug,
  )?.label;

  /* -------------------- PRODUCT LIST -------------------- */

  const serialField: "brandWiseSerial" | "categoryWiseSerial" =
    sortType === "brand" ? "brandWiseSerial" : "categoryWiseSerial";

  const { api, getKey } = getAdminProductListApi({
    brand: sortType === "brand" ? selectedSlug : "",
    productCategory: sortType === "category" ? selectedSlug : "",
    sortBy: serialField,
    size: MAX_PRODUCTS,
    page: 1,
  } as any);

  const { data: products, isLoading, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    enabled: !!selectedSlug,
  });

  useEffect(() => {
    if (products?.results) {
      // Order by the saved serial; products without one go last
      const sorted = [...products.results].sort(
        (a, b) =>
          (a[serialField] ?? Number.MAX_SAFE_INTEGER) -
          (b[serialField] ?? Number.MAX_SAFE_INTEGER),
      );
      setSortedProducts(sorted);
      setHasChanged(false);
    }
  }, [products, serialField]);

  /* -------------------- SAVE ORDER -------------------- */

  const { api: bulkUpdateSerialApi } = adminBulkUpdateProductSerialApi();

  const reorderMutation = useMutation(bulkUpdateSerialApi, {
    onSuccess: () => {
      toast.success("Product order updated successfully");
      setHasChanged(false);
      refetch();
    },
    onError: () => toast.error("Failed to update product order"),
  });

  const handleSaveOrder = () => {
    if (!selectedSlug) return toast.error("Please select an option first");
    reorderMutation.mutate({
      updateType: sortType,
      updateName: selectedSlug,
      products: sortedProducts.map((product, index) => ({
        productId: product.id,
        [serialField]: index + 1,
      })),
    });
  };

  /* -------------------- DRAG & DROP -------------------- */

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sortedProducts.findIndex((p) => p._id === active.id);
    const newIndex = sortedProducts.findIndex((p) => p._id === over.id);

    setSortedProducts((items) => arrayMove(items, oldIndex, newIndex));
    setHasChanged(true);
  };

  const handleMoveToPosition = (productId: string, newIndex: number) => {
    setSortedProducts((items) => {
      const oldIndex = items.findIndex((p) => p._id === productId);
      if (oldIndex === -1 || oldIndex === newIndex) return items;
      return arrayMove(items, oldIndex, newIndex);
    });
    setHasChanged(true);
  };

  const handleTypeChange = (type: SortType) => {
    setSortType(type);
    setSelectedSlug("");
    setSortedProducts([]);
    setHasChanged(false);
  };

  /* -------------------- UI -------------------- */

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800 md:text-2xl">
            🗂️ Product Sorting
          </h2>
          <p className="mt-0.5 text-xs text-gray-400">
            Pick a brand or category, then drag products — or type a serial
            number and press Enter — to set the order they appear in
          </p>
        </div>
        {hasChanged && (
          <button
            onClick={handleSaveOrder}
            disabled={reorderMutation.isLoading}
            className="w-full rounded-xl bg-green-600 px-8 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:bg-slate-300 sm:w-auto"
          >
            {reorderMutation.isLoading ? "Saving..." : "Save Order"}
          </button>
        )}
      </div>

      {/* Filter Card */}
      <div className="mb-6 rounded-2xl bg-white p-4 shadow-md sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium">Sort Based On</label>
            <div className="flex rounded-xl border border-gray-200 bg-gray-50 p-1">
              {(["category", "brand"] as SortType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => handleTypeChange(type)}
                  className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
                    sortType === type
                      ? "bg-gray-900 text-white shadow"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium">
              Select {sortType === "brand" ? "Brand" : "Category"}
            </label>
            <CustomDropdown
              options={options}
              selectedValue={selectedSlug}
              onSelect={(value: string) => setSelectedSlug(value)}
              width="100%"
              placeholder={`Select ${
                sortType === "brand" ? "brand" : "category"
              }`}
            />
          </div>

          {selectedSlug && !isLoading ? (
            <div className="flex flex-col justify-end">
              <p className="rounded-xl bg-gray-50 px-4 py-2.5 text-sm text-gray-600">
                <span className="font-semibold text-gray-800">
                  {sortedProducts.length}
                </span>{" "}
                products loaded for{" "}
                <span className="font-semibold text-gray-800">
                  {selectedLabel}
                </span>{" "}
                (max {MAX_PRODUCTS})
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Product List */}
      {!selectedSlug ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-gray-200 bg-white py-20 text-gray-400">
          <FiImage size={28} />
          <p className="text-sm">
            Select a {sortType} above to load its products
          </p>
        </div>
      ) : isLoading ? (
        <SpinnerLoader />
      ) : sortedProducts.length ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sortedProducts.map((p) => p._id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="flex flex-col gap-2">
              {sortedProducts.map((product, index) => (
                <SortableProductRow
                  key={product._id}
                  product={product}
                  index={index}
                  total={sortedProducts.length}
                  onMove={handleMoveToPosition}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-gray-200 bg-white py-20 text-gray-400">
          <FiImage size={28} />
          <p className="text-sm">No products found for this {sortType}</p>
        </div>
      )}
    </div>
  );
};

export default ProductSortingPage;
