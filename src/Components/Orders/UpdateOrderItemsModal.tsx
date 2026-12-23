import { deduction } from "./SingleOrderRowComponents/orderRowHelpers";
import { adminUpdateOrderItemsApi } from "@/services/adminOrdersServices";
import {
  AdminProduct,
  AdminSingleOrderDetails,
} from "@/Types/adminOrdersTypes";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { getApiErrorMessage } from "@/utils/apiError";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Alert,
  Button,
  CurrencyField,
  Dialog,
  FormGrid,
  SectionHeader,
  formatTaka,
} from "../ui";
import OrderProductPicker from "./OrderProductPicker";
import OrderTotals from "./OrderTotals";
import SelectedProductsForOrder, {
  SelectedProductType,
} from "./SelectedProductsForOrder";

interface Props {
  orderDetails?: AdminSingleOrderDetails;
  handleClose: () => void;
}

const toCartItem = (product: AdminProduct): SelectedProductType => ({
  _id: product._id,
  id: product.productId,
  name: product.name,
  price: product.price,
  discountPrice: product.discountPrice,
  quantity: product.quantity,
  image: product.image,
  size: product.size,
});

const UpdateOrderItemsModal = ({ orderDetails, handleClose }: Props) => {
  const queryClient = useQueryClient();
  const [selectedProducts, setSelectedProducts] = useState<
    SelectedProductType[]
  >([]);
  const [adminDiscount, setAdminDiscount] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const deliveryCharge = Number(orderDetails?.deliveryCharge) || 0;
  // Kept by the backend when items change (see adminUpdateOrderItems).
  const offerDiscount = Number(orderDetails?.offerDiscount) || 0;

  useEffect(() => {
    setSelectedProducts((orderDetails?.products ?? []).map(toCartItem));
    setPaidAmount(Number(orderDetails?.paidAmount) || 0);
    setAdminDiscount(Number(orderDetails?.adminDiscount) || 0);
  }, [orderDetails]);

  const handleSelectProduct = (product: AdminSingleProductType) => {
    if (selectedProducts.some((single) => single.id === product.id)) {
      toast.error("Already added");
      return;
    }
    setSelectedProducts((previous) => [
      ...previous,
      {
        _id: product._id,
        id: product.id,
        name: product.name,
        price: product.price,
        discountPrice: product.discountPrice,
        quantity: 1,
        image: product.mainImageUrl,
        size: product.size,
      },
    ]);
    toast.success("Added to order");
  };

  const { api: updateOrderItemsApi } = adminUpdateOrderItemsApi();
  const {
    mutate: updateOrderItems,
    isLoading: isSaving,
    error,
  } = useMutation(updateOrderItemsApi, {
    onSuccess: () => {
      queryClient.invalidateQueries(["getAdminOrdersListApi"]);
      queryClient.invalidateQueries(["getTodaysOrderSummeryApi"]);
      queryClient.invalidateQueries(["adminGetOrdersDetailsApi"]);
      handleClose();
    },
  });

  const sum = (amount: (product: SelectedProductType) => number) =>
    selectedProducts.reduce(
      (result, product) => result + amount(product) * product.quantity,
      0,
    );
  const totalQuantity = sum(() => 1);
  const totalProductPrice = sum((product) => Number(product.price));
  const totalDiscount = sum(
    (product) => Number(product.price) - Number(product.discountPrice),
  );
  const total =
    totalProductPrice -
    totalDiscount +
    deliveryCharge -
    offerDiscount -
    adminDiscount;

  return (
    <Dialog
      open
      flush
      dismissible={false}
      onClose={handleClose}
      size="xl"
      title="Edit order items"
      description={
        orderDetails?.orderId ? `Order ${orderDetails.orderId}` : undefined
      }
      footer={
        <>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            variant="primary"
            loading={isSaving}
            disabled={!selectedProducts.length}
            onClick={() =>
              updateOrderItems({
                orderId: orderDetails?.orderId,
                products: selectedProducts,
                userId: orderDetails?.userId,
                adminDiscount,
                paidAmount,
              })
            }
          >
            Update order
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:min-h-full lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="min-w-0 p-5">
          {error ? (
            <Alert
              tone="danger"
              className="mb-5"
              title="The order was not updated"
            >
              {getApiErrorMessage(error, "Check the connection and try again.")}
            </Alert>
          ) : null}
          <SectionHeader title="Add products" />
          <OrderProductPicker
            selected={selectedProducts}
            onSelect={handleSelectProduct}
          />
        </section>

        <aside
          aria-label="Order summary"
          className="min-w-0 border-line bg-gray-50 p-5 max-lg:border-t lg:border-l"
        >
          <SelectedProductsForOrder
            products={selectedProducts}
            handleDeleteProduct={(id) =>
              setSelectedProducts((previous) =>
                previous.filter((item) => item.id !== id),
              )
            }
            handleUpdateProductQuantity={(product, quantity) =>
              setSelectedProducts((previous) =>
                previous.map((item) =>
                  item.id === product.id ? { ...item, quantity } : item,
                ),
              )
            }
          />
          <FormGrid className="mt-5 border-t border-line pt-5">
            <CurrencyField
              label="Admin discount"
              name="adminDiscount"
              value={adminDiscount}
              onChange={(event) => setAdminDiscount(Number(event.target.value))}
            />
            <CurrencyField
              label="Paid amount"
              name="paidAmount"
              value={paidAmount}
              onChange={(event) => setPaidAmount(Number(event.target.value))}
            />
          </FormGrid>
          <OrderTotals
            className="mt-5"
            lines={[
              {
                label: `Product price (${totalQuantity} pcs)`,
                value: formatTaka(totalProductPrice, 2),
              },
              { label: "Product discount", value: deduction(totalDiscount) },
              {
                label: "Subtotal",
                value: formatTaka(totalProductPrice - totalDiscount, 2),
              },
              {
                label: "Offer discount",
                value: deduction(offerDiscount),
                hidden: offerDiscount <= 0,
              },
              { label: "Admin discount", value: deduction(adminDiscount) },
              { label: "Delivery charge", value: formatTaka(deliveryCharge, 2) },
              { label: "Total", value: formatTaka(total, 2), strong: true },
              { label: "Paid", value: deduction(paidAmount) },
            ]}
            result={{ label: "Due", value: formatTaka(total - paidAmount, 2) }}
          />
        </aside>
      </div>
    </Dialog>
  );
};

export default UpdateOrderItemsModal;
