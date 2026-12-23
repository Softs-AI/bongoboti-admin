import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { adminUpdateProductApi } from "@/services/adminProductsServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import UpdateProductPosIdModal from "./UpdateProductPosIdModal";
import UpdateProductPricingModal from "./UpdateProductPricingModal";
import UpdateProductSerialModal from "./UpdateProductSerialModal";
import UpdateProductStatusModal from "./UpdateProductStatusModal";

export type ProductQuickEdit = "pricing" | "status" | "serials" | "pos";

interface Props {
  kind: ProductQuickEdit;
  product: AdminSingleProductType;
  canEditCost: boolean;
  onClose: () => void;
}

/** The one open quick edit of the products list. */
const ProductQuickEdits = ({ kind, product, canEditCost, onClose }: Props) => {
  const queryClient = useQueryClient();
  const { api } = adminUpdateProductApi(product.id);
  const { mutateAsync: updateProduct } = useMutation(api, {
    onSuccess: () => {
      queryClient.invalidateQueries(["getAdminProductListApi"]);
    },
  });

  const dialog = { product, onClose };
  switch (kind) {
    case "pricing":
      return (
        <UpdateProductPricingModal
          {...dialog}
          canEditCost={canEditCost}
          handleUpdate={async (values) => {
            await updateProduct(values);
          }}
        />
      );
    case "status":
      return (
        <UpdateProductStatusModal
          {...dialog}
          handleUpdate={async (values) => {
            await updateProduct(values);
          }}
        />
      );
    case "serials":
      return (
        <UpdateProductSerialModal
          {...dialog}
          handleUpdate={async (values) => {
            const saving = updateProduct(values);
            toast.promise(saving, {
              loading: "Updating serials",
              success: "Serials updated",
              error: "The serials could not be updated",
            });
            await saving;
          }}
        />
      );
    case "pos":
      return (
        <UpdateProductPosIdModal
          {...dialog}
          handleUpdate={async (values) => {
            const saving = updateProduct(values);
            toast.promise(saving, {
              loading: "Updating POS ID",
              success: "POS ID updated",
              error: "The POS ID could not be updated",
            });
            await saving;
          }}
        />
      );
  }
};

export default ProductQuickEdits;
