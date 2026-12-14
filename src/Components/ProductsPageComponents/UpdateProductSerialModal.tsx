import { AWS_IMAGE_URL } from "@/environment/environment";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useFormik } from "formik";
import toast from "react-hot-toast";
import { FiGrid, FiLayers, FiTag, FiX } from "react-icons/fi";
import * as Yup from "yup";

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
    label: "Product Serial",
    description: "Position in the all-products listing",
    icon: <FiGrid />,
  },
  {
    name: "brandWiseSerial" as const,
    label: "Brand Serial",
    description: "Position within its brand",
    icon: <FiTag />,
  },
  {
    name: "categoryWiseSerial" as const,
    label: "Category Serial",
    description: "Position within its category",
    icon: <FiLayers />,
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
    <div className="flex max-h-[88vh] w-[95vw] max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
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
              Edit sorting serials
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

      <form
        onSubmit={formik.handleSubmit}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto bg-gray-50 p-4">
          {SERIAL_FIELDS.map((field) => {
            const error = formik.touched[field.name]
              ? formik.errors[field.name]
              : "";
            return (
              <div
                key={field.name}
                className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#8a1538]/10 text-sm text-[#8a1538]">
                    {field.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor={field.name}
                      className="block text-xs font-semibold text-gray-800"
                    >
                      {field.label}
                    </label>
                    <p className="truncate text-[11px] text-gray-500">
                      {field.description}
                    </p>
                  </div>
                  <input
                    id={field.name}
                    type="number"
                    name={field.name}
                    value={formik.values[field.name]}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="w-24 shrink-0 rounded-lg border border-gray-200 bg-white px-3 py-2 text-center text-sm font-bold text-gray-800 shadow-sm outline-none transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20"
                  />
                </div>
                {error ? (
                  <p className="mt-1.5 text-[11px] font-medium text-rose-600">
                    {error}
                  </p>
                ) : null}
              </div>
            );
          })}

          <p className="px-1 text-[11px] text-gray-400">
            Lower serial numbers appear first in their listing.
          </p>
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
              {formik.isSubmitting ? "Saving..." : "Save Serials"}
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}
