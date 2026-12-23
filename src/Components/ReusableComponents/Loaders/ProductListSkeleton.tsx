import { TableSkeleton } from "@/Components/ui";

const ProductsListSkeleton = () => (
  <div className="w-full overflow-hidden rounded-lg border border-line bg-surface">
    <TableSkeleton />
  </div>
);

export default ProductsListSkeleton;
