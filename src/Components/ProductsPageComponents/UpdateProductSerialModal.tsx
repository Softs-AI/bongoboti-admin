import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useFormik } from "formik";
import * as Yup from "yup";
import { NumberField } from "../ui";
import ProductQuickEditModal from "./ProductQuickEditModal";

export interface ProductSerials {
  productWiseSerial: number;
  brandWiseSerial: number;
  categoryWiseSerial: number;
}

interface Props {
  onClose: () => void;
  product: AdminSingleProductType;
  handleUpdate: (values: ProductSerials) => Promise<void>;
}

const SERIAL_FIELDS: {
  name: keyof ProductSerials;
  label: string;
  helper: string;
}[] = [
  {
    name: "productWiseSerial",
    label: "Product serial",
    helper: "Position in the list of all products.",
  },
  {
    name: "brandWiseSerial",
    label: "Brand serial",
    helper: "Position within its brand.",
  },
  {
    name: "categoryWiseSerial",
    label: "Category serial",
    helper: "Position within its category.",
  },
];

const serialSchema = Yup.number()
  .min(0, "Cannot be negative")
  .integer("Must be a whole number")
  .required("Required");

const UpdateProductSerialModal = ({
  onClose,
  product,
  handleUpdate,
}: Props) => {
  const formik = useFormik<ProductSerials>({
    initialValues: {
      productWiseSerial: Number(product.productWiseSerial ?? 0),
      brandWiseSerial: Number(product.brandWiseSerial ?? 0),
      categoryWiseSerial: Number(product.categoryWiseSerial ?? 0),
    },
    validationSchema: Yup.object({
      productWiseSerial: serialSchema,
      brandWiseSerial: serialSchema,
      categoryWiseSerial: serialSchema,
    }),
    onSubmit: async (values) => {
      try {
        await handleUpdate({
          productWiseSerial: Number(values.productWiseSerial),
          brandWiseSerial: Number(values.brandWiseSerial),
          categoryWiseSerial: Number(values.categoryWiseSerial),
        });
        onClose();
      } catch {
        // The caller has shown the error; the dialog stays open for a retry.
      }
    },
  });

  return (
    <ProductQuickEditModal
      title="Sort order"
      product={product}
      onClose={onClose}
      onSubmit={formik.handleSubmit}
      isDirty={formik.dirty}
      isSaving={formik.isSubmitting}
      saveLabel="Save serials"
    >
      <p className="text-sm text-gray-500">
        Lower serial numbers appear first in their list.
      </p>
      {SERIAL_FIELDS.map((field) => (
        <NumberField
          key={field.name}
          label={field.label}
          helper={field.helper}
          name={field.name}
          inputMode="numeric"
          value={formik.values[field.name]}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched[field.name] && formik.errors[field.name]}
        />
      ))}
    </ProductQuickEditModal>
  );
};

export default UpdateProductSerialModal;
