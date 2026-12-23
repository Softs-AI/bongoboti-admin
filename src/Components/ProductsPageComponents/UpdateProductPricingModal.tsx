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
  canEditCost?: boolean;
  handleUpdate: (values: {
    buyingPrice: number;
    price: number;
    discountPrice: number;
  }) => Promise<void>;
}

const money = (value: number) => `৳${(value ?? 0).toLocaleString()}`;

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

  const isSellingAtLoss = buyingPrice > 0 && sellingPrice < buyingPrice;

  /** Sets the discount price from a quick percentage-off shortcut. */
  const applyDiscountPercent = (percent: number) => {
    const next = Math.round(price - (price * percent) / 100);
    formik.setFieldValue("discountPrice", next < 0 ? 0 : next);
  };

  return (
    <ProductQuickEditModal
      title="Pricing"
      product={product}
      onClose={onClose}
      onSubmit={formik.handleSubmit}
      isDirty={formik.dirty}
      isSaving={formik.isSubmitting}
      saveLabel="Update pricing"
      maxWidth="max-w-lg"
    >
      {canEditCost ? (
        <PriceField
          label="Buying price (cost)"
          description="What you paid for this product"
          name="buyingPrice"
          value={formik.values.buyingPrice}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.buyingPrice ? formik.errors.buyingPrice : ""}
        />
      ) : null}

      <PriceField
        label="Regular price"
        description="Price shown before any discount"
        name="price"
        value={formik.values.price}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={formik.touched.price ? formik.errors.price : ""}
      />

      <PriceField
        label="Discount price (selling price)"
        description="Set 0 to sell at the regular price"
        name="discountPrice"
        value={formik.values.discountPrice}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={formik.touched.discountPrice ? formik.errors.discountPrice : ""}
      >
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs text-gray-500">Quick discount</span>
          {[5, 10, 15, 20, 25].map((percent) => (
            <button
              key={percent}
              type="button"
              onClick={() => applyDiscountPercent(percent)}
              className="h-7 rounded-md border border-gray-300 px-2 text-xs text-gray-700 tabular-nums hover:border-gray-400 hover:bg-gray-50"
            >
              {percent}%
            </button>
          ))}
          <button
            type="button"
            onClick={() => formik.setFieldValue("discountPrice", 0)}
            className="h-7 rounded-md px-2 text-xs text-gray-600 hover:bg-gray-100"
          >
            Clear
          </button>
        </div>
      </PriceField>

      {/* live preview */}
      <dl className="space-y-1.5 border-t border-line pt-4 text-sm">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-gray-500">Customer pays</dt>
          <dd className="text-right font-semibold text-gray-900 tabular-nums">
            {hasDiscount ? (
              <span className="mr-2 text-xs font-normal text-gray-500">
                <s>{money(price)}</s> -{discountPercentage.toFixed(0)}%
              </span>
            ) : null}
            {money(sellingPrice)}
          </dd>
        </div>
        {canEditCost ? (
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-gray-500">Profit</dt>
            <dd
              className={`text-right font-medium tabular-nums ${
                profitAmount >= 0 ? "text-emerald-700" : "text-red-700"
              }`}
            >
              {profitAmount >= 0 ? "" : "-"}
              {money(Math.abs(profitAmount))}
              <span
                className="ml-2 text-xs font-normal text-gray-500"
                title="Profit margin on selling price"
              >
                {profitPercentage === null
                  ? "No margin"
                  : `${profitPercentage.toFixed(1)}% margin`}
              </span>
            </dd>
          </div>
        ) : null}
      </dl>
      {isSellingAtLoss ? (
        <p role="status" className="text-sm text-red-700">
          Selling price is below the buying price.
        </p>
      ) : null}
    </ProductQuickEditModal>
  );
}

const PriceField = ({
  label,
  description,
  name,
  value,
  onChange,
  onBlur,
  error,
  children,
}: {
  label: string;
  description: string;
  name: string;
  value: number | string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur: (event: React.FocusEvent<HTMLInputElement>) => void;
  error?: string;
  children?: React.ReactNode;
}) => (
  <div>
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <label htmlFor={name} className={fieldLabelClass}>
          {label}
        </label>
        <p className={fieldHelperClass}>{description}</p>
      </div>
      <div className="relative w-36 shrink-0">
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-gray-500"
        >
          ৳
        </span>
        <input
          id={name}
          type="number"
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          className={getFieldClass(
            Boolean(error),
            "pl-7 text-right tabular-nums",
          )}
        />
      </div>
    </div>
    {children}
    {error ? <p className="mt-1 text-xs text-red-700">{error}</p> : null}
  </div>
);
