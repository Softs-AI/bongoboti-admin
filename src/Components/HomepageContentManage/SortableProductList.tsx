import { CellMain, EmptyState, IconButton, formatTaka } from "@/Components/ui";
import { Fragment, ReactNode } from "react";
import { FiPackage, FiX } from "react-icons/fi";
import { SortableList, SortableRow } from "./SortableList";

export interface PickedProduct {
  _id: string;
  name: string;
  mainImageUrl?: string;
  price?: number;
  discountPrice?: number;
}

interface Props<T extends PickedProduct> {
  products: T[];
  onReorder: (items: T[]) => void;
  onRemove: (id: string) => void;
  /** Price to print; defaults to the list price. */
  getPrice?: (product: T) => number | undefined;
  /** Rows after this position sit under `overflowLabel`. */
  limit?: number;
  overflowLabel?: string;
  emptyAction?: ReactNode;
}

/** Picked products of a homepage section or offer, reordered by drag or keyboard. */
const SortableProductList = <T extends PickedProduct>({
  products,
  onReorder,
  onRemove,
  getPrice = (product) => product.price,
  limit,
  overflowLabel,
  emptyAction,
}: Props<T>) => {
  if (!products.length)
    return (
      <EmptyState
        icon={<FiPackage />}
        title="No products yet"
        message="Add products from the catalogue."
        action={emptyAction}
      />
    );

  return (
    <SortableList
      items={products}
      onReorder={onReorder}
      label="Selected products"
    >
      {products.map((product, index) => (
        <Fragment key={product._id}>
          {limit !== undefined && index === limit ? (
            <li className="m-0 bg-gray-50 px-5 py-2 text-xs font-medium text-gray-600">
              {overflowLabel}
            </li>
          ) : null}
          <SortableRow
            id={product._id}
            name={product.name}
            position={index + 1}
          >
            <CellMain
              className="flex-1"
              title={product.name}
              image={product.mainImageUrl ?? null}
              meta={
                <span className="tabular-nums">
                  {formatTaka(getPrice(product), 2)}
                </span>
              }
            />
            <IconButton
              label={`Remove ${product.name}`}
              tone="danger"
              onClick={() => onRemove(product._id)}
            >
              <FiX aria-hidden className="size-4" />
            </IconButton>
          </SortableRow>
        </Fragment>
      ))}
    </SortableList>
  );
};

export default SortableProductList;
