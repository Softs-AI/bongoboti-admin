import {
  Alert,
  Button,
  CurrencyField,
  DescriptionList,
  FormGrid,
  FormSection,
  PercentField,
  formatTaka,
} from "@/Components/ui";
import { useState } from "react";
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

      <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-2">
        <div>
          <div className="flex items-start gap-2">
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
              className="mt-6"
              onClick={() => applyTargetMargin(Number(targetMargin))}
            >
              Apply
            </Button>
          </div>
          <div
            role="group"
            aria-label="Quick margins"
            className="mt-2 flex flex-wrap gap-1.5"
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

        <DescriptionList
          layout="inline"
          items={[
            {
              label: "Customer pays",
              value: (
                <span className="font-semibold tabular-nums">
                  {figures.hasDiscount ? (
                    <span className="mr-2 text-xs font-normal text-gray-500">
                      <s>{formatTaka(price, 2)}</s> −{figures.discountPercent.toFixed(0)}
                      %
                    </span>
                  ) : null}
                  {formatTaka(figures.sellingPrice, 2)}
                </span>
              ),
            },
            {
              label: "Cost",
              value: <span className="tabular-nums">{formatTaka(buyingPrice, 2)}</span>,
            },
            {
              label: "Profit",
              value: (
                <span
                  className={`tabular-nums ${figures.profit < 0 ? "text-red-700" : ""}`}
                >
                  {formatTaka(figures.profit, 2)}
                </span>
              ),
            },
            {
              label: "Margin on selling price",
              value: (
                <span className={`tabular-nums ${marginClass(figures.margin)}`}>
                  {figures.margin === null
                    ? "Not available"
                    : `${figures.margin.toFixed(1)}%`}
                </span>
              ),
            },
          ]}
        />
      </div>
      {discountPrice > price ? (
        <Alert tone="danger">
          Discount price is higher than the regular price.
        </Alert>
      ) : null}
      {figures.isLoss ? (
        <Alert tone="danger">Selling price is below the buying price.</Alert>
      ) : null}
    </FormSection>
  );
};

export default PricingSection;
