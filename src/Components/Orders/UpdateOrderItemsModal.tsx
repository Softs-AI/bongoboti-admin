import { adminUpdateOrderItemsApi } from "@/services/adminOrdersServices";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import {
  AdminProduct,
  AdminSingleOrderDetails,
} from "@/Types/adminOrdersTypes";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import ProductListToSelectForOrder from "../Orders/ProductListToSelectForOrder";
import SelectedProductsForOrder from "../Orders/SelectedProductsForOrder";
import AdminFormModal, {
  FormActions,
  FormField,
} from "../ReusableComponents/AdminFormModal";
import { getFieldClass } from "../ReusableComponents/formFieldStyles";
import ReusableFilterInput from "../ReusableComponents/ReusableFilterInput/ReusableFilterInput";
import { TableSkeleton } from "../ui";

interface SelectedProductType {
  _id: string;
  id: string;
  name: string;
  price: number;
  discountPrice: number;
  quantity: number;
  image: string;
  size: string;
}

interface Props {
  orderDetails?: AdminSingleOrderDetails;
  handleClose: () => void;
}

const UpdateOrderItemsModal = ({ orderDetails, handleClose }: Props) => {
  const queryClient = useQueryClient();
  const [productName, setProductName] = useState<string>("");
  const [productId, setProductId] = useState<string>("");
  const [selectedProducts, setSelectedProducts] =
    useState<SelectedProductType[]>();
  const [deliveryCharge, setDeliveryCharge] = useState<number>(150);
  const [totalQuantity, setTotalQuantity] = useState<number>(0);
  const [totalProductPrice, setTotalProductPrice] = useState<number>(0);
  const [totalDiscount, setTotalDiscount] = useState<number>(0);
  const [adminDiscount, setAdminDiscount] = useState<number>(0);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [refresh, setRefresh] = useState<number>(0);
  // Kept by the backend when items change (see adminUpdateOrderItems).
  const offerDiscount = Number(orderDetails?.offerDiscount ?? 0);

  const { api, getKey } = getAdminProductListApi({
    id: productId,
    name: productName,
    productCategory: "",
    productType: "",
    showInHome: "",
    brand: "",
    isTopSelling: "",
    isFeatured: "",
    isCombo: "",
    isOnSale: "",
    isAvailable: "",
    size: 20,
    page: 0,
    stock: "",
  });
  const { data: products, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleSelectProduct = (product: AdminSingleProductType) => {
    const isExist = selectedProducts?.some(
      (single: SelectedProductType) => single?.id === product.id
    );
    if (!isExist) {
      const data = {
        _id: product._id,
        id: product.id,
        name: product.name,
        price: product.price,
        discountPrice: product.discountPrice,
        quantity: 1,
        image: product.mainImageUrl,
        size: product.size,
      };
      if (selectedProducts?.length) {
        setSelectedProducts((prev) => [...prev!, data]);
      } else {
        setSelectedProducts([data]);
      }
      toast.success("added");
    } else {
      toast.error("Already added");
    }
  };

  const handleUpdateProductQuantity = (
    product: SelectedProductType,
    newQuantity: number
  ) => {
    const arr = selectedProducts;
    if (arr?.length) {
      const ind = arr.indexOf(product);
      arr[ind].quantity = newQuantity;
      setSelectedProducts(arr);
      setRefresh(refresh + 1);
    }
  };

  const handleDeleteProduct = (id: string) => {
    setSelectedProducts(
      selectedProducts?.filter((item: SelectedProductType) => item.id !== id)
    );
  };

  useEffect(() => {
    let quantity = 0;
    let productPrice = 0;
    let discount = 0;
    if (selectedProducts?.length) {
      selectedProducts?.map((product: SelectedProductType) => {
        quantity += product.quantity;
        productPrice += Number(product.price) * product.quantity;
        discount +=
          (Number(product.price) - Number(product.discountPrice)) *
          product.quantity;
      });
    }
    setTotalQuantity(quantity);
    setTotalDiscount(discount);
    setTotalProductPrice(productPrice);
  }, [selectedProducts, refresh]);

  useEffect(() => {
    const products = orderDetails?.products?.map((product: AdminProduct) => {
      return {
        _id: product._id,
        id: product.productId,
        name: product?.name,
        price: product?.price,
        discountPrice: product?.discountPrice,
        quantity: product?.quantity,
        image: product?.image,
        size: product?.size,
      };
    });
    setSelectedProducts(products);
    setPaidAmount(Number(orderDetails?.paidAmount) ?? 0);
    setAdminDiscount(Number(orderDetails?.adminDiscount) ?? 0);
    setDeliveryCharge(Number(orderDetails?.deliveryCharge) ?? 0);
  }, [orderDetails]);

  const { api: updateOrderDeliveryCostApi } = adminUpdateOrderItemsApi();
  const { mutateAsync: updateOrderDeliveryCostMutateAsync } = useMutation(
    updateOrderDeliveryCostApi,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["getAdminOrdersListApi"]);
        queryClient.invalidateQueries(["getTodaysOrderSummeryApi"]);
        queryClient.invalidateQueries(["adminGetOrdersDetailsApi"]);
        handleClose();
      },
    }
  );

  const total =
    totalProductPrice -
    totalDiscount +
    deliveryCharge -
    offerDiscount -
    adminDiscount;

  return (
    <AdminFormModal
      title="Edit order items"
      subtitle={orderDetails?.orderId}
      maxWidth="max-w-7xl"
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={() => {
            handleClose();
          }}
          saveLabel="Update order"
          disabled={!selectedProducts?.length}
          onSave={() =>
            updateOrderDeliveryCostMutateAsync({
              orderId: orderDetails?.orderId,
              products: selectedProducts,
              userId: orderDetails?.userId,
              adminDiscount: adminDiscount,
              paidAmount: paidAmount,
            })
          }
        />
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_280px]">
        <section className="min-w-0">
          <h3 className="mb-3 text-sm font-semibold text-gray-900">
            Add products
          </h3>
          <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <ReusableFilterInput
              previousValue=""
              handleClick={(value: string) => setProductId(value)}
              placeholder="Product SKU"
            />
            <ReusableFilterInput
              previousValue=""
              handleClick={(value: string) => setProductName(value)}
              placeholder="Product name"
            />
          </div>
          <div className="relative max-h-[52dvh] overflow-auto rounded-lg border border-line">
            {!isLoading ? (
              <ProductListToSelectForOrder
                products={products?.results}
                handleSelectProduct={handleSelectProduct}
              />
            ) : (
              <TableSkeleton rows={6} />
            )}
          </div>
        </section>

        <section className="min-w-0">
          <SelectedProductsForOrder
            products={selectedProducts}
            handleDeleteProduct={handleDeleteProduct}
            handleUpdateProductQuantity={handleUpdateProductQuantity}
            refresh={refresh}
          />
        </section>

        <section className="min-w-0 lg:col-span-2 xl:col-span-1">
          <h3 className="mb-3 text-sm font-semibold text-gray-900">Summary</h3>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Admin discount">
              <input
                type="number"
                id="adminDiscount"
                name="adminDiscount"
                value={adminDiscount}
                onChange={(e) => setAdminDiscount(Number(e.target.value))}
                className={getFieldClass(false, "px-3")}
              />
            </FormField>
            <FormField label="Paid amount">
              <input
                type="number"
                id="paidAmount"
                name="paidAmount"
                value={paidAmount}
                onChange={(e) => setPaidAmount(Number(e.target.value))}
                className={getFieldClass(false, "px-3")}
              />
            </FormField>
          </div>
          <dl className="mt-4">
            <SummaryLine label="Quantity" value={totalQuantity} />
            <SummaryLine label="Product price" value={`৳${totalProductPrice}`} />
            <SummaryLine label="Discount" value={`−৳${totalDiscount}`} />
            {offerDiscount > 0 && (
              <SummaryLine
                label="Offer discount"
                value={`−৳${offerDiscount}`}
              />
            )}
            <SummaryLine
              label="Admin discount"
              value={`−৳${adminDiscount ?? 0}`}
            />
            <SummaryLine
              label="Subtotal"
              value={`৳${totalProductPrice - totalDiscount}`}
            />
            <SummaryLine label="Delivery charge" value={`৳${deliveryCharge}`} />
            <div className="my-2 border-t border-line" />
            <SummaryLine label="Total" value={`৳${total}`} strong />
            <SummaryLine label="Paid" value={`−৳${paidAmount}`} />
            <SummaryLine label="Due" value={`৳${total - paidAmount}`} strong />
          </dl>
        </section>
      </div>
    </AdminFormModal>
  );
};

const SummaryLine = ({
  label,
  value,
  strong,
}: {
  label: string;
  value: string | number;
  strong?: boolean;
}) => (
  <div
    className={`flex items-baseline justify-between gap-4 py-1 text-sm ${
      strong ? "font-semibold text-gray-900" : "text-gray-700"
    }`}
  >
    <dt>{label}</dt>
    <dd className="tabular-nums">{value}</dd>
  </div>
);

export default UpdateOrderItemsModal;
