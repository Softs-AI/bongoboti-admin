import { IconButton } from "@/Components/ui";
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
import { ReactNode } from "react";
import { RxDragHandleDots2 } from "react-icons/rx";

/** Ordered list whose `SortableRow`s move by drag or with the keyboard. */
export const SortableList = <T extends { _id: string }>({
  items,
  onReorder,
  label,
  className = "",
  children,
}: {
  items: T[];
  onReorder: (items: T[]) => void;
  label: string;
  className?: string;
  children: ReactNode;
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (!over || active.id === over.id) return;
        const from = items.findIndex((item) => item._id === active.id);
        const to = items.findIndex((item) => item._id === over.id);
        onReorder(arrayMove(items, from, to));
      }}
    >
      <SortableContext
        items={items.map((item) => item._id)}
        strategy={verticalListSortingStrategy}
      >
        <ol
          aria-label={label}
          className={`m-0 list-none divide-y divide-line ${className}`}
        >
          {children}
        </ol>
      </SortableContext>
    </DndContext>
  );
};

/** One row: drag handle, position and whatever the list shows. */
export const SortableRow = ({
  id,
  name,
  position,
  children,
}: {
  id: string;
  name: string;
  position: number;
  children: ReactNode;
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
      className={`m-0 flex items-center gap-3 bg-surface py-3 pr-3 pl-2 ${
        isDragging ? "relative z-10 shadow-popover" : ""
      }`}
    >
      <div className="flex shrink-0 items-center gap-1">
        <IconButton
          {...attributes}
          {...listeners}
          label={`Reorder ${name}`}
          className="cursor-grab touch-none active:cursor-grabbing"
        >
          <RxDragHandleDots2 aria-hidden className="size-4.5" />
        </IconButton>
        <span className="w-5 text-right text-xs text-gray-500 tabular-nums">
          {position}
        </span>
      </div>
      {children}
    </li>
  );
};
