import { ROUTES } from "@/Routes";
import { getProductWiseSalesSummeryApi } from "@/services/dashboardServices";
import {
  CategoryWiseSalesSummary,
  ProductWiseSalesSummary,
} from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { BiPackage, BiSearch, BiTrendingUp } from "react-icons/bi";
import { BsBoxSeam, BsEye } from "react-icons/bs";
import { FaChevronDown, FaChevronRight } from "react-icons/fa";
import { MdOutlineCategory } from "react-icons/md";
import { useLocation, useNavigate } from "react-router-dom";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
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
  ProductSortKey,
  ReportFilters,
  SORT_OPTIONS,
  stripSkuPrefix,
} from "./productSalesReportHelpers";

const ProductWiseSalesReportOverview = () => {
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
    // Read once on mount; the URL is written from state after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Edits stay in `draft` until Apply is pressed; only `appliedFilters` feeds
  // the query, so changing a date never fires a request on its own.
  const [draft, setDraft] = useState<ReportFilters>(initialFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<ReportFilters>(initialFilters);
  const [sortKey, setSortKey] = useState<ProductSortKey>("totalQuantity");
  const [searchTerm, setSearchTerm] = useState("");
  const [collapsedCategories, setCollapsedCategories] = useState<
    Record<string, boolean>
  >({});

  const hasPendingChanges = (
    Object.keys(draft) as (keyof ReportFilters)[]
  ).some((field) => draft[field] !== appliedFilters[field]);

  const { api, getKey } = getProductWiseSalesSummeryApi(
    parseInputValue(appliedFilters.startDate),
    parseInputValue(appliedFilters.endDate),
    appliedFilters.orderStatus
  );

  const { data, isLoading, isFetching } = useQuery(getKey(), api, {
    keepPreviousData: true,
    refetchOnWindowFocus: false,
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

  const toggleCategory = (categoryName: string) =>
    setCollapsedCategories((previous) => ({
      ...previous,
      [categoryName]: !previous[categoryName],
    }));

  const setAllCollapsed = (collapsed: boolean) => {
    const next: Record<string, boolean> = {};
    (data?.results ?? []).forEach((category) => {
      next[category.category] = collapsed;
    });
    setCollapsedCategories(next);
  };

  // Search narrows the products inside each category; a category with no
  // remaining match drops out entirely, and its totals are recomputed so the
  // header never contradicts the rows below it.
  const categories = useMemo<CategoryWiseSalesSummary[]>(() => {
    const term = searchTerm.trim().toLowerCase();

    return (data?.results ?? [])
      .map((category) => {
        const products = category.products.filter((product) =>
          term
            ? product.name?.toLowerCase().includes(term) ||
              product.productId?.toLowerCase().includes(term)
            : true
        );

        if (!term) {
          return {
            ...category,
            products: [...products].sort(
              (a, b) => (b[sortKey] ?? 0) - (a[sortKey] ?? 0)
            ),
          };
        }

        return {
          ...category,
          products: [...products].sort(
            (a, b) => (b[sortKey] ?? 0) - (a[sortKey] ?? 0)
          ),
          totalQuantity: products.reduce((sum, p) => sum + p.totalQuantity, 0),
          totalRevenue: products.reduce((sum, p) => sum + p.totalRevenue, 0),
          totalDiscountedRevenue: products.reduce(
            (sum, p) => sum + p.totalDiscountedRevenue,
            0
          ),
          totalProfit: products.reduce((sum, p) => sum + p.totalProfit, 0),
        };
      })
      .filter((category) => category.products.length > 0)
      .sort((a, b) => (b[sortKey] ?? 0) - (a[sortKey] ?? 0));
  }, [data?.results, searchTerm, sortKey]);

  // Recomputed from the visible rows so the cards track an active search.
  const totals = useMemo(() => {
    return categories.reduce(
      (acc, category) => ({
        totalCategories: acc.totalCategories + 1,
        totalProducts: acc.totalProducts + category.products.length,
        totalQuantity: acc.totalQuantity + category.totalQuantity,
        totalDiscountedRevenue:
          acc.totalDiscountedRevenue + category.totalDiscountedRevenue,
        totalProfit: acc.totalProfit + category.totalProfit,
      }),
      {
        totalCategories: 0,
        totalProducts: 0,
        totalQuantity: 0,
        totalDiscountedRevenue: 0,
        totalProfit: 0,
      }
    );
  }, [categories]);

  const topQuantity = categories[0]?.products?.[0]?.totalQuantity ?? 0;

  return (
    <div className="space-y-4 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Product Wise Sales Report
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

      <ReportFilterBar
        draft={draft}
        onChange={setDraft}
        onApply={applyFilters}
        hasPendingChanges={hasPendingChanges}
        isFetching={isFetching}
      />

      {isLoading ? (
        <SpinnerLoader />
      ) : (
        <div className={isFetching ? "opacity-60 transition" : "transition"}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="UNITS SOLD"
              value={formatNumber(totals.totalQuantity)}
              hint={`${formatNumber(data?.summary?.totalOrders)} orders in range`}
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
              label="CATALOGUE"
              value={`${formatNumber(totals.totalProducts)} products`}
              hint={`Across ${formatNumber(totals.totalCategories)} categories`}
              icon={<MdOutlineCategory size={20} />}
              tone="violet"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
            <div className="relative min-w-[240px] flex-1">
              <BiSearch
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by product name or SKU"
                className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
                <span className="px-2 text-xs font-bold text-gray-500">
                  SORT BY
                </span>
                {SORT_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setSortKey(option.value)}
                    className={`rounded-md px-3 py-1 text-sm font-semibold transition ${
                      sortKey === option.value
                        ? "bg-white text-blue-600 shadow"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAllCollapsed(false)}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:border-blue-500 hover:text-blue-600"
                >
                  Expand all
                </button>
                <button
                  type="button"
                  onClick={() => setAllCollapsed(true)}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:border-blue-500 hover:text-blue-600"
                >
                  Collapse all
                </button>
              </div>
            </div>
          </div>

          {!categories.length ? (
            <div className="mt-4 rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">
              <p className="text-lg font-bold text-gray-700">
                No sales data found
              </p>
              <p className="mt-1 text-sm font-semibold text-gray-500">
                {searchTerm
                  ? "No product matches your search in this range."
                  : "Try a wider date range or a different order status."}
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {categories.map((category) => {
                const isCollapsed = collapsedCategories[category.category];

                return (
                  <div
                    key={category.category}
                    className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => toggleCategory(category.category)}
                      className="flex w-full flex-wrap items-center justify-between gap-3 bg-gray-50 px-4 py-3 text-left transition hover:bg-gray-100"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-gray-400">
                          {isCollapsed ? (
                            <FaChevronRight size={13} />
                          ) : (
                            <FaChevronDown size={13} />
                          )}
                        </span>
                        <div>
                          <p className="font-bold text-gray-800">
                            {category.category || "Uncategorised"}
                          </p>
                          <p className="text-xs font-semibold text-gray-500">
                            {formatNumber(category.products.length)} products
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-5">
                        <div className="text-right">
                          <p className="text-[11px] font-bold tracking-wide text-gray-400">
                            UNITS
                          </p>
                          <p className="font-bold text-blue-600">
                            {formatNumber(category.totalQuantity)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] font-bold tracking-wide text-gray-400">
                            REVENUE
                          </p>
                          <p className="font-bold text-gray-800">
                            {formatAmount(category.totalDiscountedRevenue)} TK
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] font-bold tracking-wide text-gray-400">
                            PROFIT
                          </p>
                          <p className="font-bold text-green-600">
                            {formatAmount(category.totalProfit)} TK
                          </p>
                        </div>
                      </div>
                    </button>

                    {!isCollapsed && (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[880px] text-left text-sm">
                          <thead className="bg-white text-[11px] uppercase tracking-wide text-gray-500">
                            <tr className="border-y border-gray-100">
                              <th className="px-4 py-2.5 font-bold">#</th>
                              <th className="px-4 py-2.5 font-bold">Product</th>
                              <th className="px-4 py-2.5 font-bold">SKU</th>
                              <th className="px-4 py-2.5 text-right font-bold">
                                Units
                              </th>
                              <th className="px-4 py-2.5 text-right font-bold">
                                Price
                              </th>
                              <th className="px-4 py-2.5 text-right font-bold">
                                Revenue
                              </th>
                              <th className="px-4 py-2.5 text-right font-bold">
                                Profit
                              </th>
                              <th className="px-4 py-2.5 text-center font-bold">
                                Action
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {category.products.map(
                              (product: ProductWiseSalesSummary, index) => (
                                <tr
                                  key={`${product.productId}-${product.size}`}
                                  className="border-b border-gray-50 transition last:border-0 hover:bg-blue-50/40"
                                >
                                  <td className="px-4 py-2.5">
                                    <span
                                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                                        index < 3
                                          ? "bg-blue-100 text-blue-600"
                                          : "bg-gray-100 text-gray-500"
                                      }`}
                                    >
                                      {index + 1}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2.5">
                                    <div className="flex items-center gap-3">
                                      <div className="w-14 shrink-0">
                                        <ImageViewer imageUrl={product.image} />
                                      </div>
                                      <div className="min-w-0">
                                        <p className="font-semibold text-gray-800">
                                          {product.name}
                                        </p>
                                        {product.size && (
                                          <p className="text-xs font-semibold text-gray-400">
                                            {product.size}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-4 py-2.5 font-mono text-xs text-gray-500">
                                    {stripSkuPrefix(product.productId)}
                                  </td>
                                  <td className="px-4 py-2.5 text-right">
                                    <p className="font-bold text-gray-800">
                                      {formatNumber(product.totalQuantity)}
                                    </p>
                                    <div className="ml-auto mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-gray-100">
                                      <div
                                        className="h-full rounded-full bg-blue-500"
                                        style={{
                                          width: `${
                                            topQuantity
                                              ? (product.totalQuantity /
                                                  topQuantity) *
                                                100
                                              : 0
                                          }%`,
                                        }}
                                      />
                                    </div>
                                  </td>
                                  <td className="px-4 py-2.5 text-right font-semibold text-gray-600">
                                    {formatAmount(product.price)} TK
                                  </td>
                                  <td className="px-4 py-2.5 text-right font-semibold text-gray-800">
                                    {formatAmount(
                                      product.totalDiscountedRevenue
                                    )}{" "}
                                    TK
                                  </td>
                                  <td className="px-4 py-2.5 text-right font-semibold text-green-600">
                                    {formatAmount(product.totalProfit)} TK
                                  </td>
                                  <td className="px-4 py-2.5 text-center">
                                    <button
                                      type="button"
                                      title="View product report"
                                      onClick={() =>
                                        navigate(
                                          `${ROUTES.SINGLE_PRODUCT_WISE_SALES(
                                            product.productId
                                          )}?startDate=${
                                            appliedFilters.startDate
                                          }&endDate=${
                                            appliedFilters.endDate
                                          }${
                                            appliedFilters.orderStatus
                                              ? `&orderStatus=${appliedFilters.orderStatus}`
                                              : ""
                                          }`
                                        )
                                      }
                                      className="inline-flex items-center justify-center rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600"
                                    >
                                      <BsEye size={15} />
                                    </button>
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductWiseSalesReportOverview;
