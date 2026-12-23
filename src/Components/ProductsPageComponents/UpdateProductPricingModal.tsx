import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useFormik } from "formik";
import toast from "react-hot-toast";
import * as Yup from "yup";
import {
  Alert,
  Button,
  CurrencyField,
  DescriptionList,
  formatTaka,
} from "../ui";
import ProductQuickEditModal from "./ProductQuickEditModal";
import { getPriceFigures } from "./productPricing";

export interface ProductPrices {
  buyingPrice: number;
  price: number;
  discountPrice: number;
}

interface Props {
  onClose: () => void;
  product: AdminSingleProductType;
  canEditCost?: boolean;
  handleUpdate: (values: ProductPrices) => Promise<void>;
}

const UpdateProductPricingModal = ({
  onClose,
  product,
  canEditCost = false,
  handleUpdate,
}: Props) => {
  const formik = useFormik<ProductPrices>({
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
        toast.success("Pricing updated");
        onClose();
      } catch {
        toast.error("The pricing could not be updated");
      }
    },
  });

  const price = Number(formik.values.price) || 0;
  const figures = getPriceFigures({
    price,
    discountPrice: Number(formik.values.discountPrice) || 0,
    buyingPrice: Number(formik.values.buyingPrice) || 0,
  });

  const applyDiscountPercent = (percent: number) =>
    formik.setFieldValue(
      "discountPrice",
      Math.max(0, Math.round(price - (price * percent) / 100)),
    );

  const field = (name: keyof ProductPrices) => ({
    name,
    value: formik.values[name],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error: formik.touched[name] && formik.errors[name],
  });

  return (
    <ProductQuickEditModal
      title="Pricing"
      product={product}
      onClose={onClose}
      onSubmit={formik.handleSubmit}
      isDirty={formik.dirty}
      isSaving={formik.isSubmitting}
      saveLabel="Update pricing"
    >
      {canEditCost ? (
        <CurrencyField
          label="Buying price"
          helper="What you paid for this product."
          {...field("buyingPrice")}
        />
      ) : null}
      <CurrencyField
        label="Regular price"
        helper="Shown before any discount."
        {...field("price")}
      />
      <div>
        <CurrencyField
          label="Discount price"
          helper="What the customer pays. Set 0 to sell at the regular price."
          {...field("discountPrice")}
        />
        <div
          role="group"
          aria-label="Set the discount price by percentage"
          className="mt-2 flex flex-wrap items-center gap-1.5"
        >
          {[5, 10, 15, 20, 25].map((percent) => (
            <Button
              key={percent}
              size="sm"
              onClick={() => applyDiscountPercent(percent)}
            >
              {percent}% off
            </Button>
          ))}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => formik.setFieldValue("discountPrice", 0)}
          >
            Clear
          </Button>
        </div>
      </div>

      <DescriptionList
        layout="inline"
        className="border-t border-line pt-4"
        items={[
          {
            label: "Customer pays",
            value: (
              <span className="tabular-nums">
                {figures.hasDiscount ? (
                  <span className="mr-2 text-xs font-normal text-gray-500">
                    <s>{formatTaka(price, 2)}</s> −{figures.discountPercent.toFixed(0)}%
                  </span>
                ) : null}
                {formatTaka(figures.sellingPrice, 2)}
              </span>
            ),
          },
          {
            label: "Profit",
            hidden: !canEditCost,
            value: (
              <span
                className={`tabular-nums ${
                  figures.profit >= 0 ? "text-emerald-700" : "text-red-700"
                }`}
              >
                {formatTaka(figures.profit, 2)}
                <span
                  className="ml-2 text-xs font-normal text-gray-500"
                  title="Profit margin on the selling price"
                >
                  {figures.margin === null
                    ? "No margin"
                    : `${figures.margin.toFixed(1)}% margin`}
                </span>
              </span>
            ),
          },
        ]}
      />
      {figures.isLoss ? (
        <Alert tone="danger">Selling price is below the buying price.</Alert>
      ) : null}
    </ProductQuickEditModal>
  );
};

export default UpdateProductPricingModal;
