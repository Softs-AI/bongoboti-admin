import { AWS_IMAGE_URL } from "@/environment/environment";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useFormik } from "formik";
import { ReactNode } from "react";
import toast from "react-hot-toast";
import {
  FiAward,
  FiCheckCircle,
  FiClock,
  FiMinus,
  FiPackage,
  FiPlus,
  FiStar,
  FiTrendingUp,
  FiX,
  FiZap,
} from "react-icons/fi";
import * as Yup from "yup";
import AdminToggleField from "../ReusableComponents/AdminToggleField";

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
  icon: ReactNode;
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
    label: "New Arrival",
    description: "Tag the product as newly arrived",
    icon: <FiZap />,
  },
  {
    name: "isBestSeller",
    label: "Best Seller",
    description: "Show the best seller badge",
    icon: <FiAward />,
  },
  {
    name: "isFeatured",
    label: "Featured",
    description: "Highlight in featured collections",
    icon: <FiStar />,
  },
  {
    name: "isTopSelling",
    label: "Top Selling",
    description: "List under top selling products",
    icon: <FiTrendingUp />,
  },
  {
    name: "isCombo",
    label: "Combo Package",
    description: "Product is sold as a combo",
    icon: <FiPackage />,
  },
  {
    name: "isAvailable",
    label: "Taking Orders",
    description: "Customers can order this product",
    icon: <FiCheckCircle />,
  },
  {
    name: "isPreOrder",
    label: "Pre-Order",
    description: "Customers pre-order it; turns Taking Orders off",
    icon: <FiClock />,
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
      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
      : quantity > 0
        ? "bg-amber-50 text-amber-700 ring-amber-200"
        : "bg-rose-50 text-rose-700 ring-rose-200";
  const stockLabel =
    quantity >= 5 ? "In Stock" : quantity > 0 ? "Running Low" : "Out Of Stock";

  const changeQuantity = (delta: number) =>
    formik.setFieldValue("availableQuantity", Math.max(0, quantity + delta));

  const activeCount = TOGGLE_FIELDS.filter(
    (field) => formik.values[field.name],
  ).length;

  return (
    <div className="flex max-h-[88vh] w-[95vw] max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
      {/* header */}
      <header className="flex items-start justify-between gap-3 border-b border-gray-100 bg-gray-50/80 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={`${AWS_IMAGE_URL}/${product.mainImageUrl}`}
            alt={product.name}
            className="size-11 shrink-0 rounded-lg border border-gray-200 bg-white object-cover"
          />
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-gray-900">
              {product.name}
            </h2>
            <p className="mt-0.5 text-[11px] text-gray-500">
              Update status ·{" "}
              <span className="font-semibold text-[#8a1538]">
                {activeCount} of {TOGGLE_FIELDS.length} enabled
              </span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-200 hover:text-gray-700"
          aria-label="Close"
        >
          <FiX className="size-4" />
        </button>
      </header>

      {/* body */}
      <form
        onSubmit={formik.handleSubmit}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex-1 overflow-y-auto bg-gray-50 p-4">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {TOGGLE_FIELDS.map((field) => (
              <AdminToggleField
                key={field.name}
                label={field.label}
                icon={field.icon}
                checked={Boolean(formik.values[field.name])}
                disabled={
                  field.name === "isAvailable" && formik.values.isPreOrder
                }
                description={
                  field.name === "isAvailable" && formik.values.isPreOrder
                    ? "Off while Pre-Order is on"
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
          <div className="mt-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-gray-800">
                  Available Quantity
                </p>
                <p className="text-[11px] text-gray-500">
                  Stock count shown to customers
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ring-inset ${stockTone}`}
                >
                  {stockLabel}
                </span>
                <div className="flex items-center overflow-hidden rounded-lg border border-gray-200">
                  <button
                    type="button"
                    onClick={() => changeQuantity(-1)}
                    className="flex size-8 cursor-pointer items-center justify-center bg-gray-50 text-gray-600 transition hover:bg-gray-100"
                    aria-label="Decrease quantity"
                  >
                    <FiMinus className="size-3.5" />
                  </button>
                  <input
                    type="number"
                    name="availableQuantity"
                    value={formik.values.availableQuantity}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="w-16 border-x border-gray-200 py-1.5 text-center text-sm font-bold text-gray-800 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => changeQuantity(1)}
                    className="flex size-8 cursor-pointer items-center justify-center bg-gray-50 text-gray-600 transition hover:bg-gray-100"
                    aria-label="Increase quantity"
                  >
                    <FiPlus className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
            {formik.touched.availableQuantity &&
            formik.errors.availableQuantity ? (
              <p className="mt-2 text-[11px] font-medium text-rose-600">
                {formik.errors.availableQuantity}
              </p>
            ) : null}
          </div>
        </div>

        {/* footer */}
        <footer className="flex items-center justify-between gap-3 border-t border-gray-100 bg-white px-4 py-3">
          <span className="text-[11px] text-gray-400">
            {formik.dirty ? "Unsaved changes" : "No changes yet"}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="cursor-pointer rounded-lg border border-gray-200 px-4 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!formik.dirty || formik.isSubmitting}
              className="cursor-pointer rounded-lg bg-[#8a1538] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
            >
              {formik.isSubmitting ? "Updating..." : "Update Status"}
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}
