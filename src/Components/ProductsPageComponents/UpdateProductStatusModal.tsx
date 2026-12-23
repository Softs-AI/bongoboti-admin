import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useFormik } from "formik";
import toast from "react-hot-toast";
import { FiMinus, FiPlus } from "react-icons/fi";
import * as Yup from "yup";
import AdminToggleField from "../ReusableComponents/AdminToggleField";
import { fieldHelperClass, fieldLabelClass } from "../ReusableComponents/formFieldStyles";
import ProductQuickEditModal from "./ProductQuickEditModal";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  product: AdminSingleProductType; // replace with your product type
  handleUpdate: (values: any) => Promise<void>;
}

interface ToggleField {
  name: string;
  label: string;
  description: string;
}

const TOGGLE_FIELDS: ToggleField[] = [
  /* {
    name: "showInHome",
    label: "Show In Home",
    description: "Display this product on the homepage",
    icon: <FiHome />,
  }, */
  {
    name: "isNewArrival",
    label: "New arrival",
    description: "Tag the product as newly arrived",
  },
  {
    name: "isBestSeller",
    label: "Best seller",
    description: "Show the best seller badge",
  },
  {
    name: "isFeatured",
    label: "Featured",
    description: "Highlight in featured collections",
  },
  {
    name: "isTopSelling",
    label: "Top selling",
    description: "List under top selling products",
  },
  {
    name: "isCombo",
    label: "Combo package",
    description: "Product is sold as a combo",
  },
  {
    name: "isAvailable",
    label: "Taking orders",
    description: "Customers can order this product",
  },
  {
    name: "isPreOrder",
    label: "Pre-order",
    description: "Customers pre-order it; turns taking orders off",
  },
];

export default function UpdateProductStatusModal({
  onClose,
  product,
  handleUpdate,
}: Props) {
  const formik: any = useFormik({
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
        toast.success("Product status updated successfully!");
        onClose();
      } catch (error: any) {
        toast.error("Failed to update product status");
      }
    },
  });

  const quantity = Number(formik.values.availableQuantity) || 0;
  const stockTone =
    quantity >= 5
      ? "text-emerald-700"
      : quantity > 0
        ? "text-amber-700"
        : "text-red-700";
  const stockLabel =
    quantity >= 5 ? "In stock" : quantity > 0 ? "Running low" : "Out of stock";

  const changeQuantity = (delta: number) =>
    formik.setFieldValue("availableQuantity", Math.max(0, quantity + delta));

  const activeCount = TOGGLE_FIELDS.filter(
    (field) => formik.values[field.name],
  ).length;

  return (
    <ProductQuickEditModal
      title="Status and stock"
      product={product}
      onClose={onClose}
      onSubmit={formik.handleSubmit}
      isDirty={formik.dirty}
      isSaving={formik.isSubmitting}
      saveLabel="Update status"
      maxWidth="max-w-2xl"
    >
      <p className="text-sm text-gray-500">
        {activeCount} of {TOGGLE_FIELDS.length} enabled
      </p>
      <div className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
        {TOGGLE_FIELDS.map((field) => (
          <AdminToggleField
            key={field.name}
            label={field.label}
            checked={Boolean(formik.values[field.name])}
            disabled={field.name === "isAvailable" && formik.values.isPreOrder}
            description={
              field.name === "isAvailable" && formik.values.isPreOrder
                ? "Off while pre-order is on"
                : field.description
            }
            onChange={(checked) => {
              formik.setFieldValue(field.name, checked);
              // Pre-order replaces normal ordering.
              if (field.name === "isPreOrder" && checked) {
                formik.setFieldValue("isAvailable", false);
              }
            }}
          />
        ))}
      </div>

      {/* stock */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <div>
          <label htmlFor="availableQuantity" className={fieldLabelClass}>
            Available quantity
          </label>
          <p className={fieldHelperClass}>Stock count shown to customers</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xs font-medium ${stockTone}`}>
            {stockLabel}
          </span>
          <div className="flex h-9 items-center overflow-hidden rounded-md border border-gray-300 focus-within:border-brand-600">
            <button
              type="button"
              onClick={() => changeQuantity(-1)}
              className="flex h-full w-9 items-center justify-center text-gray-600 hover:bg-gray-100"
              aria-label="Decrease quantity"
            >
              <FiMinus className="size-3.5" />
            </button>
            <input
              id="availableQuantity"
              type="number"
              name="availableQuantity"
              value={formik.values.availableQuantity}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="h-full w-16 border-x border-gray-300 text-center text-sm font-medium text-gray-900 tabular-nums outline-none"
            />
            <button
              type="button"
              onClick={() => changeQuantity(1)}
              className="flex h-full w-9 items-center justify-center text-gray-600 hover:bg-gray-100"
              aria-label="Increase quantity"
            >
              <FiPlus className="size-3.5" />
            </button>
          </div>
        </div>
        {formik.touched.availableQuantity && formik.errors.availableQuantity ? (
          <p className="w-full text-right text-xs text-red-700">
            {formik.errors.availableQuantity}
          </p>
        ) : null}
      </div>
    </ProductQuickEditModal>
  );
}
