import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import ProductListToSelectForOrder from "../Orders/ProductListToSelectForOrder";
import AdminFormModal from "../ReusableComponents/AdminFormModal";
import ReusableFilterInput from "../ReusableComponents/ReusableFilterInput/ReusableFilterInput";
import { TableSkeleton } from "../ui";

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
    <AdminFormModal
      title="Select combined product"
      maxWidth="max-w-2xl"
      onClose={() => handleClose()}
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
      <div className="relative h-[50dvh] overflow-auto rounded-lg border border-line">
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
          <TableSkeleton rows={6} />
        )}
      </div>
    </AdminFormModal>
  );
};

export default SelectCombineProductModal;
