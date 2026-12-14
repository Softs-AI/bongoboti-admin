import { AWS_IMAGE_URL } from "@/environment/environment";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useFormik } from "formik";
import toast from "react-hot-toast";
import { FiHash, FiLink2, FiTag, FiX } from "react-icons/fi";
import * as Yup from "yup";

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
              Link this product to your POS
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

      <form onSubmit={formik.handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 overflow-y-auto bg-gray-50 p-4">
          {/* reference ids, so the id can be matched against the POS catalogue */}
          <div className="mb-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-gray-200 bg-white p-2.5 shadow-sm">
              <span className="flex items-center gap-1 text-[10px] font-semibold tracking-wide text-gray-400 uppercase">
                <FiHash className="size-3" /> Product ID
              </span>
              <p className="mt-1 truncate font-mono text-xs font-bold text-gray-800">
                {product.id}
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-2.5 shadow-sm">
              <span className="flex items-center gap-1 text-[10px] font-semibold tracking-wide text-gray-400 uppercase">
                <FiTag className="size-3" /> SKU
              </span>
              <p className="mt-1 truncate font-mono text-xs font-bold text-gray-800">
                {(product as { sku?: string }).sku || "—"}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#8a1538]/10 text-sm text-[#8a1538]">
                <FiLink2 />
              </span>
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="posProductId"
                  className="block text-xs font-semibold text-gray-800"
                >
                  POS Product ID
                </label>
                <p className="truncate text-[11px] text-gray-500">
                  Sent with orders pushed to the POS
                </p>
              </div>
            </div>

            <input
              id="posProductId"
              type="text"
              name="posProductId"
              value={formik.values.posProductId}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="Enter the POS product id"
              className="mt-3 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-800 shadow-sm outline-none transition placeholder:font-normal placeholder:text-gray-400 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20"
            />

            {formik.touched.posProductId && formik.errors.posProductId ? (
              <p className="mt-1.5 text-[11px] font-medium text-rose-600">
                {formik.errors.posProductId}
              </p>
            ) : null}

            {product.posProductId && !formik.values.posProductId.trim() ? (
              <p className="mt-2 rounded-lg bg-amber-50 px-2 py-1.5 text-[11px] font-medium text-amber-700">
                Saving now clears the POS link for this product.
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
              {formik.isSubmitting ? "Saving..." : "Save POS ID"}
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}
