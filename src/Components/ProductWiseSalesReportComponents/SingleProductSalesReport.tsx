import { ROUTES } from "@/Routes";
import { getSingleProductSalesSummeryApi } from "@/services/dashboardServices";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { BiArrowBack, BiPackage, BiTrendingUp } from "react-icons/bi";
import { BsBoxSeam, BsTag } from "react-icons/bs";
import { useLocation, useNavigate } from "react-router-dom";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import SalesSummaryGraphPieOnly from "../ReusableComponents/SellSummeryComponents/SalesSummaryGraphPieOnly";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import ReportFilterBar from "./ReportFilterBar";
import StatCard from "./StatCard";
import {
  buildDefaultFilters,
  formatAmount,
  formatNumber,
  formatRangeLabel,
  isFilterRangeValid,
  parseInputValue,
  ReportFilters,
  stripSkuPrefix,
} from "./productSalesReportHelpers";

interface Props {
  productId: string;
}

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

  const { data, isLoading, isFetching } = useQuery(getKey(), api, {
    keepPreviousData: true,
    refetchOnWindowFocus: false,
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

  // `results` already merges every size of the product into a single row;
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
    <div className="space-y-4 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              navigate(`${ROUTES.PRODUCT_WISE_SALES}${search}`)
            }
            className="rounded-lg border border-gray-300 p-2 text-gray-600 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600"
            title="Back to product wise report"
          >
            <BiArrowBack size={18} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Single Product Report
            </h2>
            <p className="mt-0.5 text-sm font-semibold text-gray-500">
              {formatRangeLabel(
                appliedFilters.startDate,
                appliedFilters.endDate
              )}
              {appliedFilters.orderStatus
                ? ` · ${appliedFilters.orderStatus}`
                : " · All statuses"}
            </p>
          </div>
        </div>
      </div>

      <ReportFilterBar
        draft={draft}
        onChange={setDraft}
        onApply={applyFilters}
        hasPendingChanges={hasPendingChanges}
        isFetching={isFetching}
      />

      {isLoading ? (
        <SpinnerLoader />
      ) : !product ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <p className="text-lg font-bold text-gray-700">
            No sales for this product
          </p>
          <p className="mt-1 text-sm font-semibold text-gray-500">
            SKU {stripSkuPrefix(productId)} had no orders in this range.
          </p>
        </div>
      ) : (
        <div className={isFetching ? "opacity-60 transition" : "transition"}>
          <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="w-24 shrink-0">
              <ImageViewer imageUrl={product.image} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold text-gray-800">
                {product.name}
              </h3>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-gray-600">
                  SKU {stripSkuPrefix(product.productId)}
                </span>
                {product.category && (
                  <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-600">
                    {product.category}
                  </span>
                )}
                {variants.length > 1 && (
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-600">
                    {variants.length} size variants
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="UNITS SOLD"
              value={formatNumber(totals.totalQuantity)}
              hint={`Across ${formatNumber(totalOrders)} orders`}
              icon={<BsBoxSeam size={20} />}
              tone="blue"
            />
            <StatCard
              label="REVENUE"
              value={`${formatAmount(totals.totalDiscountedRevenue)} TK`}
              hint="After product discounts"
              icon={<BiTrendingUp size={20} />}
              tone="green"
            />
            <StatCard
              label="PROFIT"
              value={`${formatAmount(totals.totalProfit)} TK`}
              hint="Discount price minus buying price"
              icon={<BiPackage size={20} />}
              tone="amber"
            />
            <StatCard
              label="DISCOUNT GIVEN"
              value={`${formatAmount(discountGiven)} TK`}
              hint={`On ${formatAmount(totals.totalRevenue)} TK list value`}
              icon={<BsTag size={20} />}
              tone="violet"
            />
          </div>

          {variants.length > 1 && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="border-b border-gray-100 px-4 py-3">
                <p className="font-bold text-gray-800">Variant breakdown</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-500">
                    <tr>
                      <th className="px-4 py-2.5 font-bold">Size</th>
                      <th className="px-4 py-2.5 text-right font-bold">
                        Units
                      </th>
                      <th className="px-4 py-2.5 text-right font-bold">
                        Revenue
                      </th>
                      <th className="px-4 py-2.5 text-right font-bold">
                        Profit
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {variants.map((variant) => (
                      <tr
                        key={variant.size}
                        className="border-t border-gray-50 hover:bg-blue-50/40"
                      >
                        <td className="px-4 py-2.5 font-semibold text-gray-700">
                          {variant.size || "-"}
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold text-gray-800">
                          {formatNumber(variant.totalQuantity)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-gray-800">
                          {formatAmount(variant.totalDiscountedRevenue)} TK
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-green-600">
                          {formatAmount(variant.totalProfit)} TK
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="font-bold text-gray-800">
              Order status &amp; source breakdown
            </p>
            <SalesSummaryGraphPieOnly data={data?.metrics} />
          </div>
        </div>
      )}
    </div>
  );
};

export default SingleProductSalesReport;
