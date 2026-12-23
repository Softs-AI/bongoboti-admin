import { EmptyState, IconButton } from "@/Components/ui";
import { AWS_IMAGE_URL } from "@/environment/environment";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Fragment } from "react";
import { FiPackage, FiX } from "react-icons/fi";
import { RxDragHandleDots2 } from "react-icons/rx";

interface PickedProduct {
  _id: string;
  name: string;
  mainImageUrl?: string;
  price?: number;
  discountPrice?: number;
}

interface Props<T extends PickedProduct> {
  products: T[];
  onReorder: (update: (items: T[]) => T[]) => void;
  onRemove: (id: string) => void;
  /** Price to print; defaults to the list price. */
  getPrice?: (product: T) => number | undefined;
  /** Rows after this position sit under `overflowLabel`. */
  limit?: number;
  overflowLabel?: string;
}

/** Picked products of a homepage section or offer, reordered by drag or keyboard. */
const SortableProductList = <T extends PickedProduct>({
  products,
  onReorder,
  onRemove,
  getPrice = (product) => product.price,
  limit,
  overflowLabel,
}: Props<T>) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  if (!products.length)
    return (
      <EmptyState
        icon={<FiPackage />}
        title="No products yet"
        message="Add products from the list."
      />
    );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (!over || active.id === over.id) return;
        const oldIndex = products.findIndex((i) => i._id === active.id);
        const newIndex = products.findIndex((i) => i._id === over.id);
        onReorder((items) => arrayMove(items, oldIndex, newIndex));
      }}
    >
      <SortableContext
        items={products.map((product) => product._id)}
        strategy={verticalListSortingStrategy}
      >
        <ol className="m-0 max-h-[560px] list-none overflow-y-auto">
          {products.map((product, index) => (
            <Fragment key={product._id}>
              {limit !== undefined && index === limit ? (
                <li className="m-0 border-b border-line bg-gray-50 px-4 py-2 text-xs font-medium text-gray-600">
                  {overflowLabel}
                </li>
              ) : null}
              <SortableRow
                id={product._id}
                name={product.name}
                imageUrl={product.mainImageUrl}
                price={getPrice(product)}
                position={index + 1}
                onRemove={() => onRemove(product._id)}
              />
            </Fragment>
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
};

const SortableRow = ({
  id,
  name,
  imageUrl,
  price,
  position,
  onRemove,
}: {
  id: string;
  name: string;
  imageUrl?: string;
  price?: number;
  position: number;
  onRemove: () => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`m-0 flex items-center gap-2 border-b border-line bg-surface py-2 pr-2 pl-1.5 last:border-b-0 ${
        isDragging ? "relative z-10 shadow-popover" : ""
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${name}`}
        title="Drag to reorder"
        className="flex h-9 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-gray-400 transition-colors hover:text-gray-900 active:cursor-grabbing"
      >
        <RxDragHandleDots2 aria-hidden size={18} />
      </button>
      <span className="w-5 shrink-0 text-right text-xs text-gray-500 tabular-nums">
        {position}
      </span>
      <img
        src={`${AWS_IMAGE_URL}/${imageUrl}`}
        alt=""
        loading="lazy"
        className="size-10 shrink-0 rounded-md border border-line object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-900" title={name}>
          {name}
        </p>
        <p className="text-xs text-gray-500 tabular-nums">
          ৳{price?.toLocaleString()}
        </p>
      </div>
      <IconButton label={`Remove ${name}`} tone="danger" onClick={onRemove}>
        <FiX className="size-4" />
      </IconButton>
    </li>
  );
};

export default SortableProductList;
