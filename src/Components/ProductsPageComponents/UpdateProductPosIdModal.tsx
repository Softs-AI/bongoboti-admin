import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Alert, DescriptionList, TextField } from "../ui";
import ProductQuickEditModal from "./ProductQuickEditModal";

interface Props {
  onClose: () => void;
  product: AdminSingleProductType;
  handleUpdate: (values: { posProductId: string }) => Promise<void>;
}

const UpdateProductPosIdModal = ({ onClose, product, handleUpdate }: Props) => {
  const formik = useFormik({
    initialValues: { posProductId: product.posProductId ?? "" },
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
        // The caller has shown the error; the dialog stays open for a retry.
      }
    },
  });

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
      {/* Reference ids, to match the product against the POS catalogue. */}
      <DescriptionList
        cols={2}
        items={[
          { label: "Product ID", value: product.id },
          {
            label: "SKU",
            value: (product as { sku?: string }).sku || "Not set",
          },
        ]}
      />
      <TextField
        label="POS product ID"
        name="posProductId"
        value={formik.values.posProductId}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={formik.touched.posProductId && formik.errors.posProductId}
        helper="Sent with orders pushed to the POS."
      />
      {product.posProductId && !formik.values.posProductId.trim() ? (
        <Alert tone="warning">
          Saving now clears the POS link for this product.
        </Alert>
      ) : null}
    </ProductQuickEditModal>
  );
};

export default UpdateProductPosIdModal;
