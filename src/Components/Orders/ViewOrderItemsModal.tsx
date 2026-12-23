import {
  AdminProduct,
  AdminSingleOrderDetails,
} from "@/Types/adminOrdersTypes";
import AdminFormModal from "../ReusableComponents/AdminFormModal";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import { Button } from "../ui";

interface Props {
  orderDetails?: AdminSingleOrderDetails;
  handleClose: () => void;
}

const ViewOrderItemsModal = ({ orderDetails, handleClose }: Props) => (
  <AdminFormModal
    title="Order items"
    subtitle={orderDetails?.orderId}
    maxWidth="max-w-xl"
    onClose={handleClose}
    footer={<Button onClick={handleClose}>Close</Button>}
  >
    <ul className="m-0 list-none divide-y divide-line">
      {orderDetails?.products?.map((product: AdminProduct) => (
        <li
          key={product._id}
          className="mb-0 flex items-center gap-3 py-3 first:pt-0 last:pb-0"
        >
          <ImageViewer
            imageUrl={product.image}
            size="size-14"
            alt={product.name}
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-gray-900">{product.name}</p>
            <p className="text-xs text-gray-500">
              {[product.brand, product.size].filter(Boolean).join(", ")}
            </p>
          </div>
          <p className="shrink-0 text-right text-sm text-gray-900 tabular-nums">
            ৳{product.discountPrice}
            <span className="block text-xs text-gray-500">
              {product.quantity} pcs
            </span>
          </p>
        </li>
      ))}
    </ul>
  </AdminFormModal>
);

export default ViewOrderItemsModal;
