import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useFormik } from "formik";
import toast from "react-hot-toast";
import * as Yup from "yup";
import {
  fieldHelperClass,
  fieldLabelClass,
  getFieldClass,
} from "../ReusableComponents/formFieldStyles";
import ProductQuickEditModal from "./ProductQuickEditModal";

interface Props {
  onClose: () => void;
  product: AdminSingleProductType;
  handleUpdate: (values: { posProductId: string }) => Promise<void>;
}

export default function UpdateProductPosIdModal({
  onClose,
  product,
  handleUpdate,
}: Props) {
  const formik = useFormik({
    initialValues: {
      posProductId: product.posProductId ?? "",
    },
    validationSchema: Yup.object({
      posProductId: Yup.string()
        .trim()
        .max(60, "POS ID looks too long")
        .nullable(),
    }),
    onSubmit: async (values) => {
      try {
        await handleUpdate({ posProductId: values.posProductId.trim() });
        onClose();
      } catch {
        toast.error("Failed to update POS ID");
      }
    },
  });

  const error = formik.touched.posProductId ? formik.errors.posProductId : "";

  return (
    <ProductQuickEditModal
      title="POS product ID"
      product={product}
      onClose={onClose}
      onSubmit={formik.handleSubmit}
      isDirty={formik.dirty}
      isSaving={formik.isSubmitting}
      saveLabel="Save POS ID"
    >
      {/* reference ids, so the id can be matched against the POS catalogue */}
      <dl className="grid grid-cols-2 gap-4 text-sm">
        <div className="min-w-0">
          <dt className="text-xs text-gray-500">Product ID</dt>
          <dd className="truncate text-gray-900">{product.id}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-gray-500">SKU</dt>
          <dd className="truncate text-gray-900">
            {(product as { sku?: string }).sku || "Not set"}
          </dd>
        </div>
      </dl>

      <div>
        <label htmlFor="posProductId" className={fieldLabelClass}>
          POS product ID
        </label>
        <input
          id="posProductId"
          type="text"
          name="posProductId"
          value={formik.values.posProductId}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          aria-invalid={Boolean(error)}
          className={getFieldClass(Boolean(error))}
        />
        {error ? (
          <p className="mt-1 text-xs text-red-700">{error}</p>
        ) : (
          <p className={fieldHelperClass}>Sent with orders pushed to the POS.</p>
        )}
        {product.posProductId && !formik.values.posProductId.trim() ? (
          <p className="mt-2 text-xs text-amber-700">
            Saving now clears the POS link for this product.
          </p>
        ) : null}
      </div>
    </ProductQuickEditModal>
  );
}
