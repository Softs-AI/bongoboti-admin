import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useFormik } from "formik";
import toast from "react-hot-toast";
import { FiMinus, FiPlus } from "react-icons/fi";
import * as Yup from "yup";
import { IconButton, NumberField } from "../ui";
import ProductFlagSwitches from "./ProductFlagSwitches";
import ProductQuickEditModal from "./ProductQuickEditModal";
import { ProductFlag } from "./productFlags";

export type ProductStatusValues = Record<ProductFlag, boolean> & {
  showInHome: boolean;
  availableQuantity: number;
};

interface Props {
  onClose: () => void;
  product: AdminSingleProductType;
  handleUpdate: (values: ProductStatusValues) => Promise<void>;
}

const UpdateProductStatusModal = ({
  onClose,
  product,
  handleUpdate,
}: Props) => {
  const formik = useFormik<ProductStatusValues>({
    initialValues: {
      showInHome: product.showInHome,
      isNewArrival: product.isNewArrival,
      isBestSeller: product.isBestSeller,
      isFeatured: product.isFeatured,
      isTopSelling: product.isTopSelling,
      isCombo: product.isCombo,
      isAvailable: product.isAvailable,
      isPreOrder: Boolean(product.isPreOrder),
      availableQuantity: product.availableQuantity,
    },
    validationSchema: Yup.object({
      availableQuantity: Yup.number()
        .min(0, "Cannot be negative")
        .required("Required"),
    }),
    onSubmit: async (values) => {
      try {
        await handleUpdate(values);
        toast.success("Product status updated");
        onClose();
      } catch {
        toast.error("The product status could not be updated");
      }
    },
  });

  const quantity = Number(formik.values.availableQuantity) || 0;
  const [stockLabel, stockClass] =
    quantity >= 5
      ? ["In stock", "text-emerald-700"]
      : quantity > 0
        ? ["Running low", "text-amber-700"]
        : ["Out of stock", "text-red-700"];
  const changeQuantity = (delta: number) =>
    formik.setFieldValue("availableQuantity", Math.max(0, quantity + delta));

  return (
    <ProductQuickEditModal
      title="Status and stock"
      product={product}
      onClose={onClose}
      onSubmit={formik.handleSubmit}
      isDirty={formik.dirty}
      isSaving={formik.isSubmitting}
      saveLabel="Update status"
      size="md"
    >
      <ProductFlagSwitches
        isOn={(flag) => Boolean(formik.values[flag])}
        onChange={(flag, checked) => formik.setFieldValue(flag, checked)}
      />
      <div className="flex items-start gap-1 border-t border-line pt-5">
        <NumberField
          label="Available quantity"
          name="availableQuantity"
          inputMode="numeric"
          className="w-48"
          value={formik.values.availableQuantity ?? ""}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={
            formik.touched.availableQuantity && formik.errors.availableQuantity
          }
          labelAside={<span className={stockClass}>{stockLabel}</span>}
          helper="Stock count shown to customers."
          trailing="pcs"
        />
        <div className="mt-6 flex">
          <IconButton
            label="Decrease quantity"
            disabled={quantity <= 0}
            onClick={() => changeQuantity(-1)}
          >
            <FiMinus aria-hidden className="size-3.5" />
          </IconButton>
          <IconButton
            label="Increase quantity"
            onClick={() => changeQuantity(1)}
          >
            <FiPlus aria-hidden className="size-3.5" />
          </IconButton>
        </div>
      </div>
    </ProductQuickEditModal>
  );
};

export default UpdateProductStatusModal;
