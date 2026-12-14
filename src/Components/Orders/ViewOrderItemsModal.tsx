import {
  AdminProduct,
  AdminSingleOrderDetails,
} from "@/Types/adminOrdersTypes";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";

interface Props {
  orderDetails?: AdminSingleOrderDetails;
  handleClose: () => void;
}

const ViewOrderItemsModal = ({ orderDetails, handleClose }: Props) => {
  return (
    <div className="flex w-[400px] flex-col gap-0 rounded-lg bg-slate-200 p-4 md:w-[600px] lg:w-[800px]">
      <h2 className="text-center font-semibold">Order Items</h2>
      <div className="grid max-h-[70vh] gap-2 overflow-y-auto">
        {orderDetails?.products?.map((product: AdminProduct, index: number) => (
          <div
            key={product._id}
            className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
          >
            <ImageViewer imageUrl={product.image} />
            <div className="flex flex-col">
              <h3 className="text-lg font-semibold text-gray-800">
                {index + 1}) {product.name}
              </h3>
              <div className="mt-1 flex items-center gap-4">
                <p className="text-sm text-gray-600">Brand: {product.brand}</p>
                <p className="text-sm text-gray-600">Size: {product.size}</p>
                <span className="text-base font-medium text-gray-700">
                  Price: {product.discountPrice}
                </span>
                <span className="text-sm text-gray-500">
                  Qty: {product.quantity} pcs
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2 flex w-full items-center justify-center gap-4 px-2">
        <button
          className="bg-primary w-full rounded-lg px-4 py-2 font-normal text-white hover:bg-red-600 disabled:bg-gray-400"
          disabled={false}
          onClick={handleClose}
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default ViewOrderItemsModal;
