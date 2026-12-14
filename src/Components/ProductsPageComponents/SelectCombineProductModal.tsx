import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import ProductListToSelectForOrder from "../Orders/ProductListToSelectForOrder";
import ReusableFilterInput from "../ReusableComponents/ReusableFilterInput/ReusableFilterInput";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";

interface CombinerProductType {
  slug: string;
  name: string;
  mainImageUrl: string;
  _id: string;
}

interface Props {
  handleClose: () => void;
  setSelectedCombinedProduct: (product: CombinerProductType) => void;
  selectedCombinedProduct?: CombinerProductType;
}
const SelectCombineProductModal = ({
  handleClose,
  setSelectedCombinedProduct,
}: Props) => {
  const [productName, setProductName] = useState<string>("");
  const [productId, setProductId] = useState<string>("");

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
  return (
    <div className="h-[500px] w-[500px] rounded-lg bg-white p-2">
      <div className="flex items-center justify-between">
        <h2>Select Combined Product</h2>
        <button
          className="rounded-lg bg-red-600 px-4 py-1 text-white"
          onClick={() => handleClose()}
        >
          X
        </button>
      </div>
      <div className="my-2 flex items-center gap-4">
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
      <div className="h-[400px] overflow-auto">
        {!isLoading ? (
          <ProductListToSelectForOrder
            products={products?.results}
            handleSelectProduct={(product: AdminSingleProductType) => {
              setSelectedCombinedProduct({
                slug: product.slug,
                name: product.name,
                mainImageUrl: product.mainImageUrl,
                _id: product._id,
              });
              handleClose();
            }}
          />
        ) : (
          <SpinnerLoader />
        )}
      </div>
    </div>
  );
};

export default SelectCombineProductModal;
