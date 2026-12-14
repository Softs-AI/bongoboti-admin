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
import { BiX } from "react-icons/bi";
import ProductListToSelectForOrder from "../Orders/ProductListToSelectForOrder";
import SelectedProductsForOrder from "../Orders/SelectedProductsForOrder";
import ReusableFilterInput from "../ReusableComponents/ReusableFilterInput/ReusableFilterInput";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";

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

  return (
    <div className="flex w-full items-center justify-center">
      <div className="flex flex-col gap-2 rounded-lg bg-slate-200 p-4 md:w-[95%]">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Update Order Items</h2>
          <button onClick={handleClose}>
            <BiX className="text-2xl" />
          </button>
        </div>
        <div className="mt-2 w-full">
          <div className="grid grid-cols-12 gap-2">
            <div className="col col-span-4 w-full">
              <div className="my-2 flex w-full items-center gap-4">
                <ReusableFilterInput
                  previousValue=""
                  handleClick={(value: string) => setProductId(value)}
                  placeholder="Product SKU"
                />
                <ReusableFilterInput
                  previousValue=""
                  handleClick={(value: string) => setProductName(value)}
                  placeholder="Product Name"
                />
              </div>
              <div className="h-[430px] overflow-y-auto">
                {!isLoading ? (
                  <ProductListToSelectForOrder
                    products={products?.results}
                    handleSelectProduct={handleSelectProduct}
                  />
                ) : (
                  <SpinnerLoader />
                )}
              </div>
            </div>
            <div className="col col-span-5 w-full">
              <div className="h-[480px] overflow-y-auto">
                <SelectedProductsForOrder
                  products={selectedProducts}
                  handleDeleteProduct={handleDeleteProduct}
                  handleUpdateProductQuantity={handleUpdateProductQuantity}
                  refresh={refresh}
                />
              </div>
            </div>
            <div className="col col-span-3 w-full rounded-lg border-2 border-black p-2">
              <h2 className="mb-4 text-center text-2xl font-semibold">
                Order Summary
              </h2>
              <div className="flex w-full gap-4 ">
                <div className=" w-full">
                  <label htmlFor="name" className="block text-sm font-normal">
                    Admin Discount :
                  </label>
                  <input
                    type="number"
                    id="adminDiscount"
                    name="adminDiscount"
                    value={adminDiscount}
                    onChange={(e) => setAdminDiscount(Number(e.target.value))}
                    className="w-full rounded border border-slate-400 p-2 text-sm font-normal"
                  />
                </div>
                {/* <div className="mb-4 w-full">
                  <label htmlFor="name" className="block text-sm font-normal">
                    Bkash Number :
                  </label>
                  <input
                    type="text"
                    id="bkashAccount"
                    name="bkashAccount"
                    value={formik.values.bkashAccount}
                    onChange={formik.handleChange}
                    className="w-full rounded border border-slate-400 p-2 text-sm  font-normal"
                  />
                  {formik.errors.name && formik.touched.name && (
                    <p className="text-xs text-red-600">{formik.errors.name}</p>
                  )}
                </div> */}
                <div className="w-full">
                  <label htmlFor="name" className="block text-sm font-normal">
                    Paid Amount :
                  </label>
                  <input
                    type="number"
                    id="paidAmount"
                    name="paidAmount"
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(Number(e.target.value))}
                    className="w-full rounded border border-slate-400 p-2 text-sm font-normal"
                  />
                  {/* {formik.errors.name && formik.touched.name && (
                    <p className="text-xs text-red-600">{formik.errors.name}</p>
                  )} */}
                </div>
              </div>
              <div className="rounded-lg border-2 py-4 shadow-lg">
                <table className="w-full ">
                  <tbody>
                    <tr style={{ backgroundColor: "#E1E3E7" }}>
                      <td className="p-2 text-sm font-normal">Quantity</td>
                      <td className="p-2 text-sm font-normal">:</td>
                      <td className="p-2 text-sm font-normal">
                        {totalQuantity}
                      </td>
                    </tr>
                    <tr style={{ backgroundColor: "white" }}>
                      <td className="p-2 text-sm font-normal">Product Price</td>
                      <td className="p-2 text-sm font-normal">:</td>
                      <td className="p-2 text-sm font-normal">
                        ৳ {totalProductPrice}
                      </td>
                    </tr>
                    <tr style={{ backgroundColor: "#E1E3E7" }}>
                      <td className="p-2 text-sm font-normal">Discount</td>
                      <td className="p-2 text-sm font-normal">:</td>
                      <td className="p-2 text-sm font-normal">
                        ৳ {totalDiscount}
                      </td>
                    </tr>
                    {offerDiscount > 0 && (
                      <tr style={{ backgroundColor: "white" }}>
                        <td className="p-2 text-sm font-normal">
                          Offer Discount
                        </td>
                        <td className="p-2 text-sm font-normal">:</td>
                        <td className="p-2 text-sm font-normal">
                          ৳ {offerDiscount}
                        </td>
                      </tr>
                    )}
                    <tr style={{ backgroundColor: "white" }}>
                      <td className="p-2 text-sm font-normal">
                        Admin Discount
                      </td>
                      <td className="p-2 text-sm font-normal">:</td>
                      <td className="p-2 text-sm font-normal">
                        ৳ {adminDiscount ?? 0}
                      </td>
                    </tr>
                    <tr style={{ backgroundColor: "#E1E3E7" }}>
                      <td className="p-2 text-sm font-normal">
                        Subtotal Price
                      </td>
                      <td className="p-2 text-sm font-normal">:</td>
                      <td className="p-2 text-sm font-normal">
                        ৳ {totalProductPrice - totalDiscount}
                      </td>
                    </tr>
                    <tr style={{ backgroundColor: "white" }}>
                      <td className="p-2 text-sm font-normal">
                        Delivery Charge
                      </td>
                      <td className="p-2 text-sm font-normal">:</td>
                      <td className="p-2 text-sm font-normal">
                        ৳ {deliveryCharge}
                      </td>
                    </tr>
                    <tr style={{ backgroundColor: "#E1E3E7" }}>
                      <td className="p-2 text-sm font-normal">Total</td>
                      <td className="p-2 text-sm font-normal">:</td>
                      <td className="p-2 text-sm font-normal">
                        ৳{" "}
                        {totalProductPrice -
                          totalDiscount +
                          deliveryCharge -
                          offerDiscount -
                          adminDiscount}
                      </td>
                    </tr>
                    <tr style={{ backgroundColor: "white" }}>
                      <td className="p-2 text-sm font-normal">Paid Amount</td>
                      <td className="p-2 text-sm font-normal">:</td>
                      <td className="p-2 text-sm font-normal">
                        ৳ {paidAmount}
                      </td>
                    </tr>
                    <tr style={{ backgroundColor: "#E1E3E7" }}>
                      <td className="p-2 text-sm font-normal">Due Amount</td>
                      <td className="p-2 text-sm font-normal">:</td>
                      <td className="p-2 text-sm font-normal">
                        ৳{" "}
                        {totalProductPrice -
                          totalDiscount +
                          deliveryCharge -
                          offerDiscount -
                          adminDiscount -
                          paidAmount}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center gap-4">
          <button
            className="w-[150px] rounded-lg bg-red-600 p-2 text-white"
            onClick={() => {
              handleClose();
            }}
          >
            Close
          </button>
          <button
            className="bg-primary w-[150px] rounded-lg p-2 text-white disabled:cursor-not-allowed disabled:bg-slate-400"
            disabled={!selectedProducts?.length}
            onClick={() =>
              updateOrderDeliveryCostMutateAsync({
                orderId: orderDetails?.orderId,
                products: selectedProducts,
                userId: orderDetails?.userId,
                adminDiscount: adminDiscount,
                paidAmount: paidAmount,
              })
            }
          >
            Update
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpdateOrderItemsModal;
