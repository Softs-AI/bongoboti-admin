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
  handleUpdate: (values: {
    productWiseSerial: number;
    brandWiseSerial: number;
    categoryWiseSerial: number;
  }) => Promise<void>;
}

const SERIAL_FIELDS = [
  {
    name: "productWiseSerial" as const,
    label: "Product serial",
    description: "Position in the all-products listing",
  },
  {
    name: "brandWiseSerial" as const,
    label: "Brand serial",
    description: "Position within its brand",
  },
  {
    name: "categoryWiseSerial" as const,
    label: "Category serial",
    description: "Position within its category",
  },
];

const serialSchema = Yup.number()
  .min(0, "Cannot be negative")
  .integer("Must be a whole number")
  .required("Required");

export default function UpdateProductSerialModal({
  onClose,
  product,
  handleUpdate,
}: Props) {
  const formik = useFormik({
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
        toast.error("Failed to update serials");
      }
    },
  });

  return (
    <ProductQuickEditModal
      title="Sorting serials"
      product={product}
      onClose={onClose}
      onSubmit={formik.handleSubmit}
      isDirty={formik.dirty}
      isSaving={formik.isSubmitting}
      saveLabel="Save serials"
    >
      <p className="text-sm text-gray-500">
        Lower serial numbers appear first in their listing.
      </p>
      {SERIAL_FIELDS.map((field) => {
        const error = formik.touched[field.name]
          ? formik.errors[field.name]
          : "";
        return (
          <div key={field.name}>
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <label htmlFor={field.name} className={fieldLabelClass}>
                  {field.label}
                </label>
                <p className={fieldHelperClass}>{field.description}</p>
              </div>
              <div className="w-28 shrink-0">
                <input
                  id={field.name}
                  type="number"
                  name={field.name}
                  value={formik.values[field.name]}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  aria-invalid={Boolean(error)}
                  className={getFieldClass(
                    Boolean(error),
                    "text-right tabular-nums",
                  )}
                />
              </div>
            </div>
            {error ? (
              <p className="mt-1 text-right text-xs text-red-700">{error}</p>
            ) : null}
          </div>
        );
      })}
    </ProductQuickEditModal>
  );
}
