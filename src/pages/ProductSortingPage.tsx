import {
  Button,
  Combobox,
  EmptyState,
  ErrorState,
  FilterBar,
  formatTaka,
  NumberField,
  PageHeader,
  Segmented,
  TableFrame,
  TableScroll,
  TableSkeleton,
  Thumb,
} from "@/Components/ui";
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
import { FiImage, FiMove } from "react-icons/fi";
import { RxDragHandleDots2 } from "react-icons/rx";

import {
  DndContext,
  DragEndEvent,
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
    <li
      ref={setNodeRef}
      style={style}
      className="relative m-0 flex items-center gap-3 border-b border-line bg-surface px-3 py-2 last:border-b-0"
    >
      {/* Drag handle */}
      <div
        {...listeners}
        {...attributes}
        aria-label={`Drag ${product.name}`}
        className="flex h-9 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-gray-500 select-none hover:bg-gray-100 hover:text-gray-700 active:cursor-grabbing"
        title="Drag to reorder"
      >
        <RxDragHandleDots2 aria-hidden className="size-4.5" />
      </div>

      {/* Position: type a number and press Enter to move */}
      <NumberField
        className="w-14 shrink-0"
        inputClassName="text-center"
        inputMode="numeric"
        min={1}
        max={total}
        value={positionValue}
        onChange={(event) => setPositionValue(event.target.value)}
        onBlur={commitPosition}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        aria-label={`Position of ${product.name}`}
        title="Type a position and press Enter to move"
      />

      <Thumb src={product.mainImageUrl} className="size-10" />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-900">
          {product.name}
        </p>
        <p className="mt-0.5 truncate text-xs text-gray-500">
          {[product.id, product.brand, product.productCategory]
            .filter(Boolean)
            .join(", ")}
        </p>
      </div>

      <p className="shrink-0 text-sm text-gray-900 tabular-nums">
        {formatTaka(product.price, 2)}
      </p>
    </li>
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
    stock: "",
    size: MAX_PRODUCTS,
    page: 1,
  });

  const { data: products, isLoading, isError, refetch } = useQuery(getKey(), api, {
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
      toast.success("Product order saved");
      setHasChanged(false);
      refetch();
    },
    onError: () => toast.error("The product order could not be saved"),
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

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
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

  const typeLabel = sortType === "brand" ? "brand" : "category";

  return (
    <div className="flex h-full min-h-0 flex-col max-sm:h-auto">
      <PageHeader
        title="Product sorting"
        description="Drag products, or type a position and press Enter, to set the order they appear in."
        actions={
          <>
            {hasChanged ? (
              <span role="status" className="text-xs text-amber-700">
                Unsaved order
              </span>
            ) : null}
            <Button
              variant="primary"
              onClick={handleSaveOrder}
              disabled={!hasChanged}
              loading={reorderMutation.isLoading}
            >
              Save order
            </Button>
          </>
        }
      />

      <FilterBar>
        <Segmented
          label="Sort by"
          value={sortType}
          options={[
            { value: "category", label: "Category" },
            { value: "brand", label: "Brand" },
          ]}
          onChange={handleTypeChange}
        />
        <Combobox
          filter
          size="sm"
          aria-label={`Choose a ${typeLabel}`}
          placeholder={`Choose a ${typeLabel}`}
          value={selectedSlug}
          options={options}
          onChange={setSelectedSlug}
          className="w-full sm:w-64"
        />
        {selectedSlug && !isLoading ? (
          <p className="text-xs text-gray-500">
            {sortedProducts.length} products in {selectedLabel} (max{" "}
            {MAX_PRODUCTS})
          </p>
        ) : null}
      </FilterBar>

      <TableFrame fill>
        <TableScroll fill>
        {!selectedSlug ? (
          <EmptyState
            icon={<FiMove />}
            title={`Choose a ${typeLabel}`}
            message="Its products load here in their current order."
          />
        ) : isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState
            message="Products could not be loaded."
            onRetry={() => refetch()}
          />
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
              <ul className="m-0 list-none">
                {sortedProducts.map((product, index) => (
                  <SortableProductRow
                    key={product._id}
                    product={product}
                    index={index}
                    total={sortedProducts.length}
                    onMove={handleMoveToPosition}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        ) : (
          <EmptyState
            icon={<FiImage />}
            title="No products"
            message={`This ${typeLabel} has no products to sort.`}
          />
        )}
        </TableScroll>
      </TableFrame>
    </div>
  );
};

export default ProductSortingPage;
