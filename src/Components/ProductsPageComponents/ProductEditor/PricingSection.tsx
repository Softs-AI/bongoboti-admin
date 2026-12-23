import {
  Alert,
  Button,
  CurrencyField,
  formatTaka,
  FormBand,
  FormGrid,
  FormSection,
  PercentField,
} from "@/Components/ui";
import { ReactNode, useState } from "react";
import toast from "react-hot-toast";
import { getPriceFigures, marginClass } from "../productPricing";
import { ProductEditorState } from "./useProductEditor";

const PricingSection = ({ editor }: { editor: ProductEditorState }) => {
  const { field, formik } = editor;
  const [targetMargin, setTargetMargin] = useState("");

  const buyingPrice = Number(formik.values.buyingPrice) || 0;
  const price = Number(formik.values.price) || 0;
  const discountPrice = Number(formik.values.discountPrice) || 0;
  const figures = getPriceFigures({ price, discountPrice, buyingPrice });

  /** Discount price for a target margin: cost / (1 - margin). */
  const applyTargetMargin = (margin: number) => {
    if (!buyingPrice) {
      toast.error("Enter the buying price first");
      return;
    }
    if (!Number.isFinite(margin) || margin < 0 || margin >= 100) {
      toast.error("Enter a profit margin between 0 and 99");
      return;
    }
    formik.setFieldValue(
      "discountPrice",
      Math.round(buyingPrice / (1 - margin / 100)).toString(),
    );
    setTargetMargin(margin.toString());
  };

  return (
    <FormSection
      id="pricing"
      title="Pricing"
      description="Set the discount price to 0 to sell at the regular price."
    >
      <FormGrid cols={3}>
        <CurrencyField
          {...field("buyingPrice")}
          required
          label="Buying price"
          placeholder="0"
        />
        <CurrencyField
          {...field("price")}
          required
          label="Regular price"
          placeholder="0"
        />
        <CurrencyField
          {...field("discountPrice")}
          required
          label="Discount price"
          placeholder="0"
        />
      </FormGrid>

      <div className="flex flex-col gap-x-4 gap-y-3 sm:flex-row sm:flex-wrap sm:items-start">
        <div className="flex items-start gap-2 sm:w-80 sm:shrink-0">
          <PercentField
            className="min-w-0 flex-1"
            label="Set discount price by profit margin"
            value={targetMargin}
            onChange={(event) => setTargetMargin(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              applyTargetMargin(Number(targetMargin));
            }}
            placeholder="e.g. 25"
            helper={
              buyingPrice
                ? "Buying price ÷ (1 − margin)"
                : "Enter the buying price to use this."
            }
          />
          <Button
            className="mt-5.5"
            onClick={() => applyTargetMargin(Number(targetMargin))}
          >
            Apply
          </Button>
        </div>
        <div
          role="group"
          aria-label="Quick margins"
          className="flex flex-wrap gap-1.5 sm:mt-6"
        >
          {[10, 15, 20, 25, 30, 40].map((margin) => (
            <Button
              key={margin}
              size="sm"
              onClick={() => applyTargetMargin(margin)}
            >
              {margin}%
            </Button>
          ))}
        </div>
      </div>

      {discountPrice > price ? (
        <Alert tone="danger">
          Discount price is higher than the regular price.
        </Alert>
      ) : null}
      {figures.isLoss ? (
        <Alert tone="danger">Selling price is below the buying price.</Alert>
      ) : null}

      <FormBand className="bg-gray-50">
        <dl className="m-0 grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
          <Figure
            label="Customer pays"
            value={formatTaka(figures.sellingPrice, 2)}
            note={
              figures.hasDiscount ? (
                <>
                  <s>{formatTaka(price, 2)}</s> −
                  {figures.discountPercent.toFixed(0)}%
                </>
              ) : (
                "Regular price"
              )
            }
          />
          <Figure
            label="Cost"
            value={formatTaka(buyingPrice, 2)}
            note="Buying price"
          />
          <Figure
            label="Profit"
            value={formatTaka(figures.profit, 2)}
            valueClass={figures.profit < 0 ? "text-red-700" : undefined}
            note="Per piece"
          />
          <Figure
            label="Margin"
            value={
              figures.margin === null ? "–" : `${figures.margin.toFixed(1)}%`
            }
            valueClass={marginClass(figures.margin)}
            note={
              figures.margin === null
                ? "Needs both prices"
                : "Of the selling price"
            }
          />
        </dl>
      </FormBand>
    </FormSection>
  );
};

export default PricingSection;

const Figure = ({
  label,
  value,
  note,
  valueClass = "text-gray-900",
}: {
  label: string;
  value: string;
  note: ReactNode;
  valueClass?: string;
}) => (
  <div className="min-w-0 bg-gray-50 px-5 py-3.5">
    <dt className="text-xs text-gray-500">{label}</dt>
    <dd className="m-0">
      <span
        className={`block truncate text-lg font-semibold tabular-nums ${valueClass}`}
      >
        {value}
      </span>
      <span className="text-xs text-gray-500 tabular-nums">{note}</span>
    </dd>
  </div>
);
