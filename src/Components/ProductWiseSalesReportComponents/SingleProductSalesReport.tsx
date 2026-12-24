import {
  Column,
  DataTable,
  ErrorState,
  PageHeader,
  Panel,
  StatStrip,
} from "@/Components/ui";
import { getSingleProductSalesSummeryApi } from "@/services/dashboardServices";
import { GetProductWiseSalesSummaryResponse } from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import ReportEmptyState from "../ReusableComponents/ReportsUI/ReportEmptyState";
import {
  formatNumber,
  formatTaka,
  parseInputValue,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import { REPORT_QUERY } from "../ReusableComponents/ReportsUI/reportQuery";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
import SalesSummaryGraphPieOnly from "../ReusableComponents/SellSummeryComponents/SalesSummaryGraphPieOnly";
import ReportFilterBar from "./ReportFilterBar";
import {
  buildDefaultFilters,
  formatRangeLabel,
  isFilterRangeValid,
  ReportFilters,
  stripSkuPrefix,
} from "./productSalesReportHelpers";

type Variant = NonNullable<
  GetProductWiseSalesSummaryResponse["variants"]
>[number];

interface Props {
  productId: string;
}

const variantColumns: Column<Variant>[] = [
  { key: "variant", header: "Variant", cell: (variant) => variant.variantLabel },
  {
    key: "units",
    header: "Units",
    align: "right",
    sortable: true,
    sortValue: (variant) => variant.totalQuantity,
    className: "font-medium text-gray-900!",
    cell: (variant) => formatNumber(variant.totalQuantity),
  },
  {
    key: "revenue",
    header: "Revenue",
    align: "right",
    sortable: true,
    sortValue: (variant) => variant.totalDiscountedRevenue,
    cell: (variant) => formatTaka(variant.totalDiscountedRevenue),
  },
  {
    key: "profit",
    header: "Profit",
    align: "right",
    sortable: true,
    sortValue: (variant) => variant.totalProfit,
    cell: (variant) => formatTaka(variant.totalProfit),
  },
];

const SingleProductSalesReport = ({ productId }: Props) => {
  const navigate = useNavigate();
  const { search } = useLocation();

  const initialFilters = useMemo<ReportFilters>(() => {
    const params = new URLSearchParams(search);
    const defaults = buildDefaultFilters();

    return {
      startDate: params.get("startDate") || defaults.startDate,
      endDate: params.get("endDate") || defaults.endDate,
      orderStatus: params.get("orderStatus") ?? "",
    };
    // Read once on mount; the range carries over from the overview page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Edits stay in `draft` until Apply is pressed; only `appliedFilters` feeds
  // the query, so changing a date never fires a request on its own.
  const [draft, setDraft] = useState<ReportFilters>(initialFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<ReportFilters>(initialFilters);

  const hasPendingChanges = (
    Object.keys(draft) as (keyof ReportFilters)[]
  ).some((field) => draft[field] !== appliedFilters[field]);

  const { api, getKey } = getSingleProductSalesSummeryApi(
    parseInputValue(appliedFilters.startDate),
    parseInputValue(appliedFilters.endDate),
    appliedFilters.orderStatus,
    productId
  );

  const { data, isLoading, isError, isFetching, refetch } = useQuery(getKey(), api, {
    ...REPORT_QUERY,
    enabled: !!productId,
  });

  // Keep the URL shareable, but drive it from the applied filters only.
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("startDate", appliedFilters.startDate);
    params.set("endDate", appliedFilters.endDate);
    if (appliedFilters.orderStatus) {
      params.set("orderStatus", appliedFilters.orderStatus);
    }

    const nextSearch = `?${params.toString()}`;
    if (nextSearch !== search) {
      navigate(nextSearch, { replace: true });
    }
  }, [appliedFilters, navigate, search]);

  const applyFilters = () => {
    if (!isFilterRangeValid(draft)) return;
    setAppliedFilters(draft);
  };

  // `results` already merges every variant of the product into a single row;
  // `variants` keeps them split for the breakdown table.
  const product = data?.results?.[0];
  const variants = data?.variants ?? [];
  const totals = {
    totalQuantity: product?.totalQuantity ?? 0,
    totalRevenue: product?.totalRevenue ?? 0,
    totalDiscountedRevenue: product?.totalDiscountedRevenue ?? 0,
    totalProfit: product?.totalProfit ?? 0,
  };

  const totalOrders =
    data?.metrics?.status?.reduce(
      (sum, entry) => sum + (entry.totalCount ?? 0),
      0
    ) ?? 0;

  const discountGiven = totals.totalRevenue - totals.totalDiscountedRevenue;

  return (
    <div className="space-y-5">
      <PageHeader
        title={product?.name ?? `SKU ${stripSkuPrefix(productId)}`}
        description={`${formatRangeLabel(
          appliedFilters.startDate,
          appliedFilters.endDate,
        )}, ${appliedFilters.orderStatus || "all statuses"}`}
      />

      <ReportFilterBar
        draft={draft}
        onChange={setDraft}
        onApply={applyFilters}
        hasPendingChanges={hasPendingChanges}
        isFetching={isFetching}
      />

      {isLoading ? (
        <ReportSkeleton />
      ) : isError ? (
        <Panel flush>
          <ErrorState
            message="This product's sales could not be loaded."
            onRetry={() => refetch()}
          />
        </Panel>
      ) : !product ? (
        <ReportEmptyState
          title="No sales for this product"
          message={`SKU ${stripSkuPrefix(productId)} had no orders in this range.`}
        />
      ) : (
        <div
          aria-busy={isFetching}
          className={`space-y-5 transition-opacity duration-150 ${isFetching ? "opacity-60" : ""}`}
        >
          <div className="flex items-center gap-4">
            <ImageViewer
              imageUrl={product.image}
              alt={product.name}
              size="size-16"
            />
            <dl className="flex flex-wrap gap-x-8 gap-y-2 text-ui">
              <div>
                <dt className="text-xs text-gray-500">SKU</dt>
                <dd className="font-medium text-gray-900">
                  {stripSkuPrefix(product.productId)}
                </dd>
              </div>
              {product.category ? (
                <div>
                  <dt className="text-xs text-gray-500">Category</dt>
                  <dd className="font-medium text-gray-900">
                    {product.category}
                  </dd>
                </div>
              ) : null}
              {variants.length > 1 ? (
                <div>
                  <dt className="text-xs text-gray-500">Sizes sold</dt>
                  <dd className="font-medium text-gray-900">
                    {variants.length}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>

          <StatStrip
            items={[
              {
                key: "units",
                label: "Units sold",
                value: formatNumber(totals.totalQuantity),
                hint: `Across ${formatNumber(totalOrders)} orders`,
              },
              {
                key: "revenue",
                label: "Revenue",
                value: formatTaka(totals.totalDiscountedRevenue),
                hint: "After product discounts",
              },
              {
                key: "profit",
                label: "Profit",
                value: formatTaka(totals.totalProfit),
                hint: "Discount price minus buying price",
              },
              {
                key: "discount",
                label: "Discount given",
                value: formatTaka(discountGiven),
                hint: `On ${formatTaka(totals.totalRevenue)} list value`,
              },
            ]}
          />

          {variants.length > 1 ? (
            <Panel title="By size" flush className="overflow-hidden">
              <DataTable
                bare
                label="Sales by variant"
                rows={variants}
                rowKey={(variant, index) => variant.variantLabel || index}
                columns={variantColumns}
                minWidth={480}
              />
            </Panel>
          ) : null}

          <Panel title="Orders by status and source">
            <SalesSummaryGraphPieOnly data={data?.metrics} />
          </Panel>
        </div>
      )}
    </div>
  );
};

export default SingleProductSalesReport;
