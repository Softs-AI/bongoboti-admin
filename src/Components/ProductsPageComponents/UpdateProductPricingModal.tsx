import { AWS_IMAGE_URL } from "@/environment/environment";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useFormik } from "formik";
import toast from "react-hot-toast";
import {
  FiAlertTriangle,
  FiDollarSign,
  FiTag,
  FiTrendingUp,
  FiX,
} from "react-icons/fi";
import * as Yup from "yup";

interface Props {
  onClose: () => void;
  product: AdminSingleProductType;
  canEditCost?: boolean;
  handleUpdate: (values: {
    buyingPrice: number;
    price: number;
    discountPrice: number;
  }) => Promise<void>;
}

const money = (value: number) => `৳${(value ?? 0).toLocaleString()}`;

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white py-2 pr-3 pl-7 text-sm font-semibold text-gray-800 shadow-sm outline-none transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20";

export default function UpdateProductPricingModal({
  onClose,
  product,
  canEditCost = false,
  handleUpdate,
}: Props) {
  const formik = useFormik({
    initialValues: {
      buyingPrice: product.buyingPrice ?? 0,
      price: product.price ?? 0,
      discountPrice: product.discountPrice ?? 0,
    },
    validationSchema: Yup.object({
      buyingPrice: Yup.number()
        .min(0, "Cannot be negative")
        .required("Required"),
      price: Yup.number()
        .min(1, "Price must be greater than 0")
        .required("Required"),
      discountPrice: Yup.number()
        .min(0, "Cannot be negative")
        .max(Yup.ref("price"), "Discount price cannot exceed the regular price")
        .required("Required"),
    }),
    onSubmit: async (values) => {
      try {
        await handleUpdate({
          buyingPrice: Number(values.buyingPrice),
          price: Number(values.price),
          discountPrice: Number(values.discountPrice),
        });
        toast.success("Pricing updated successfully!");
        onClose();
      } catch {
        toast.error("Failed to update pricing");
      }
    },
  });

  const price = Number(formik.values.price) || 0;
  const discountPrice = Number(formik.values.discountPrice) || 0;
  const buyingPrice = Number(formik.values.buyingPrice) || 0;

  const sellingPrice = discountPrice > 0 ? discountPrice : price;
  const hasDiscount = discountPrice > 0 && discountPrice < price;
  const discountPercentage = hasDiscount
    ? ((price - discountPrice) / price) * 100
    : 0;
  const profitAmount = sellingPrice - buyingPrice;
  const profitPercentage =
    sellingPrice > 0 && buyingPrice > 0
      ? (profitAmount / sellingPrice) * 100
      : null;

  const profitTone =
    profitPercentage === null
      ? { pill: "bg-gray-100 text-gray-500", bar: "bg-gray-300" }
      : profitPercentage >= 20
        ? { pill: "bg-emerald-100 text-emerald-700", bar: "bg-emerald-500" }
        : profitPercentage >= 10
          ? { pill: "bg-amber-100 text-amber-700", bar: "bg-amber-500" }
          : profitPercentage > 0
            ? { pill: "bg-orange-100 text-orange-700", bar: "bg-orange-500" }
            : { pill: "bg-rose-100 text-rose-700", bar: "bg-rose-500" };

  const isSellingAtLoss = buyingPrice > 0 && sellingPrice < buyingPrice;

  /** Sets the discount price from a quick percentage-off shortcut. */
  const applyDiscountPercent = (percent: number) => {
    const next = Math.round(price - (price * percent) / 100);
    formik.setFieldValue("discountPrice", next < 0 ? 0 : next);
  };

  return (
    <div className="flex max-h-[88vh] w-[95vw] max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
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
              Update pricing · currently{" "}
              <span className="font-semibold text-[#8a1538]">
                {money(
                  product.discountPrice > 0
                    ? product.discountPrice
                    : product.price
                )}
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

      <form
        onSubmit={formik.handleSubmit}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex-1 overflow-y-auto bg-gray-50 p-4">
          <div className="flex flex-col gap-3">
            {canEditCost ? (
              <PriceField
                label="Buying Price (cost)"
                description="What you paid for this product"
                icon={<FiDollarSign />}
                name="buyingPrice"
                value={formik.values.buyingPrice}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.buyingPrice ? formik.errors.buyingPrice : ""
                }
              />
            ) : null}

            <PriceField
              label="Regular Price"
              description="Price shown before any discount"
              icon={<FiTag />}
              name="price"
              value={formik.values.price}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.price ? formik.errors.price : ""}
            />

            <PriceField
              label="Discount Price (selling price)"
              description="Set 0 to sell at the regular price"
              icon={<FiTrendingUp />}
              name="discountPrice"
              value={formik.values.discountPrice}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.discountPrice ? formik.errors.discountPrice : ""
              }
            >
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-medium text-gray-400">
                  Quick set
                </span>
                {[5, 10, 15, 20, 25].map((percent) => (
                  <button
                    key={percent}
                    type="button"
                    onClick={() => applyDiscountPercent(percent)}
                    className="cursor-pointer rounded-full border border-gray-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-gray-600 transition hover:border-[#8a1538]/40 hover:bg-[#8a1538]/10 hover:text-[#8a1538]"
                  >
                    -{percent}%
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => formik.setFieldValue("discountPrice", 0)}
                  className="cursor-pointer rounded-full border border-gray-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-gray-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                >
                  Clear
                </button>
              </div>
            </PriceField>
          </div>

          {/* live preview */}
          <div className="mt-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
            <p className="mb-2 text-[10px] font-bold tracking-wide text-gray-400 uppercase">
              Preview
            </p>

            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-gray-900">
                  {money(sellingPrice)}
                </span>
                {hasDiscount ? (
                  <span className="text-xs text-gray-400 line-through">
                    {money(price)}
                  </span>
                ) : null}
              </div>
              {hasDiscount ? (
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">
                  -{discountPercentage.toFixed(0)}%
                </span>
              ) : null}
            </div>

            {canEditCost ? (
              <>
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <span className="text-gray-500">Profit</span>
                  <span
                    className={`font-bold ${
                      profitAmount >= 0 ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {profitAmount >= 0 ? "+" : "-"}
                    {money(Math.abs(profitAmount))}
                  </span>
                </div>

                <div className="mt-1.5 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full transition-all ${profitTone.bar}`}
                      style={{
                        width: `${Math.min(Math.max(profitPercentage ?? 0, 0), 100)}%`,
                      }}
                    />
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${profitTone.pill}`}
                    title="Profit margin on selling price"
                  >
                    {profitPercentage === null
                      ? "N/A"
                      : `${profitPercentage.toFixed(1)}%`}
                  </span>
                </div>
              </>
            ) : null}

            {isSellingAtLoss ? (
              <p className="mt-2 flex items-center gap-1.5 rounded-lg bg-rose-50 px-2 py-1.5 text-[11px] font-medium text-rose-700">
                <FiAlertTriangle className="shrink-0" />
                Selling price is below the buying price.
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
              {formik.isSubmitting ? "Updating..." : "Update Pricing"}
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}

const PriceField = ({
  label,
  description,
  icon,
  name,
  value,
  onChange,
  onBlur,
  error,
  children,
}: {
  label: string;
  description: string;
  icon: React.ReactNode;
  name: string;
  value: number | string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur: (event: React.FocusEvent<HTMLInputElement>) => void;
  error?: string;
  children?: React.ReactNode;
}) => (
  <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
    <div className="flex items-center gap-2.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#8a1538]/10 text-sm text-[#8a1538]">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <label
          htmlFor={name}
          className="block text-xs font-semibold text-gray-800"
        >
          {label}
        </label>
        <p className="truncate text-[11px] text-gray-500">{description}</p>
      </div>
      <div className="relative w-32 shrink-0">
        <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-sm font-semibold text-gray-400">
          ৳
        </span>
        <input
          id={name}
          type="number"
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          className={inputClass}
        />
      </div>
    </div>
    {children}
    {error ? (
      <p className="mt-1.5 text-[11px] font-medium text-rose-600">{error}</p>
    ) : null}
  </div>
);
