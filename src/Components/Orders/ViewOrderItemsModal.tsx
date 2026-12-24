import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import { Button, Dialog, EmptyState, formatAmount } from "../ui";

interface Props {
  orderDetails?: AdminSingleOrderDetails;
  handleClose: () => void;
}

const ViewOrderItemsModal = ({ orderDetails, handleClose }: Props) => {
  const products = orderDetails?.products ?? [];
  return (
    <Dialog
      open
      onClose={handleClose}
      title="Order items"
      description={orderDetails?.orderId}
      footer={<Button onClick={handleClose}>Close</Button>}
    >
      {products.length ? (
        <ul className="m-0 list-none divide-y divide-line">
          {products.map((product) => (
            <li
              key={product._id}
              className="m-0 flex items-center gap-3 py-3 first:pt-0 last:pb-0"
            >
              <ImageViewer
                imageUrl={product.image}
                size="size-14"
                alt={product.name}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium break-words text-gray-900">
                  {product.name}
                </p>
                <p className="text-xs text-gray-500">
                  {[product.brand, product.variantLabel].filter(Boolean).join(", ")}
                </p>
              </div>
              <p className="shrink-0 text-right text-sm text-gray-900 tabular-nums">
                ৳{formatAmount(product.discountPrice, 2)}
                <span className="block text-xs text-gray-500">
                  {product.quantity} pcs
                </span>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No products on this order" />
      )}
    </Dialog>
  );
};

export default ViewOrderItemsModal;
