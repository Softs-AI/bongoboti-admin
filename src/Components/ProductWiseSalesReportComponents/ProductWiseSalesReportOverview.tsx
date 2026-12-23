import {
  Button,
  buttonClass,
  EmptyState,
  ErrorState,
  PageHeader,
  Segmented,
  StatStrip,
  Toolbar,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { getProductWiseSalesSummeryApi } from "@/services/dashboardServices";
import {
  CategoryWiseSalesSummary,
  ProductWiseSalesSummary,
} from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { FiChevronRight, FiSearch } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import {
  formatNumber,
  formatTaka,
  parseInputValue,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
import {
  reportControlClass,
  reportRowClass,
  reportTdClass,
  reportThClass,
} from "../ReusableComponents/ReportsUI/reportStyles";
import ReportFilterBar from "./ReportFilterBar";
import {
  buildDefaultFilters,
  formatRangeLabel,
  isFilterRangeValid,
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

  const { data, isLoading, isError, isFetching, refetch } = useQuery(getKey(), api, {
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

  const productReportUrl = (productId: string) =>
    `${ROUTES.SINGLE_PRODUCT_WISE_SALES(productId)}?startDate=${
      appliedFilters.startDate
    }&endDate=${appliedFilters.endDate}${
      appliedFilters.orderStatus
        ? `&orderStatus=${appliedFilters.orderStatus}`
        : ""
    }`;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Product sales"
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
        <div className="rounded-lg border border-line bg-surface">
          <ErrorState
            message="Product sales could not be loaded."
            onRetry={() => refetch()}
          />
        </div>
      ) : (
        <div
          aria-busy={isFetching}
          className={`transition-opacity duration-150 ${isFetching ? "opacity-60" : ""}`}
        >
          <StatStrip
            className="mb-4"
            items={[
              {
                key: "units",
                label: "Units sold",
                value: formatNumber(totals.totalQuantity),
                hint: `${formatNumber(data?.summary?.totalOrders)} orders in range`,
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
                key: "catalogue",
                label: "Products sold",
                value: formatNumber(totals.totalProducts),
                hint: `Across ${formatNumber(totals.totalCategories)} categories`,
              },
            ]}
          />

          <Toolbar>
            <div className="relative w-full sm:w-72">
              <FiSearch
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                aria-label="Search by product name or SKU"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Product name or SKU"
                className={`${reportControlClass} w-full pl-9 placeholder:text-gray-500`}
              />
            </div>
            <div className="flex items-center gap-2 sm:ml-auto">
              <span className="text-xs text-gray-500">Sort by</span>
              <Segmented
                label="Sort by"
                value={sortKey}
                onChange={setSortKey}
                options={SORT_OPTIONS}
              />
            </div>
            <Button size="sm" variant="ghost" onClick={() => setAllCollapsed(false)}>
              Expand all
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setAllCollapsed(true)}>
              Collapse all
            </Button>
          </Toolbar>

          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            {!categories.length ? (
              <EmptyState
                title={searchTerm ? "No matching products" : "No sales in this range"}
                message={
                  searchTerm
                    ? "No product matches your search in this range."
                    : "Try a wider date range or a different order status."
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[880px] text-left text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className={`${reportThClass} w-12`}>#</th>
                      <th className={reportThClass}>Product</th>
                      <th className={reportThClass}>SKU</th>
                      <th className={`${reportThClass} text-right`}>Units</th>
                      <th className={`${reportThClass} text-right`}>Price</th>
                      <th className={`${reportThClass} text-right`}>Revenue</th>
                      <th className={`${reportThClass} text-right`}>Profit</th>
                      <th className={reportThClass}>
                        <span className="sr-only">Report</span>
                      </th>
                    </tr>
                  </thead>
                  {categories.map((category) => {
                    const isCollapsed = collapsedCategories[category.category];

                    return (
                      <tbody key={category.category}>
                        <tr className="border-t border-line bg-gray-50/70 font-medium text-gray-900 tabular-nums">
                          <td colSpan={3} className="px-4 py-2">
                            <button
                              type="button"
                              aria-expanded={!isCollapsed}
                              onClick={() => toggleCategory(category.category)}
                              className="flex items-center gap-2 rounded hover:text-brand-600"
                            >
                              <FiChevronRight
                                aria-hidden
                                className={`size-4 text-gray-400 transition-transform duration-150 ${
                                  isCollapsed ? "" : "rotate-90"
                                }`}
                              />
                              {category.category || "Uncategorised"}
                              <span className="text-xs font-normal text-gray-500">
                                {formatNumber(category.products.length)} products
                              </span>
                            </button>
                          </td>
                          <td className="px-4 py-2 text-right">
                            {formatNumber(category.totalQuantity)}
                          </td>
                          <td />
                          <td className="px-4 py-2 text-right">
                            {formatTaka(category.totalDiscountedRevenue)}
                          </td>
                          <td className="px-4 py-2 text-right">
                            {formatTaka(category.totalProfit)}
                          </td>
                          <td />
                        </tr>
                        {isCollapsed
                          ? null
                          : category.products.map(
                              (product: ProductWiseSalesSummary, index) => (
                                <tr
                                  key={`${product.productId}-${product.size}`}
                                  className={reportRowClass}
                                >
                                  <td className="px-4 py-2 text-xs text-gray-500 tabular-nums">
                                    {index + 1}
                                  </td>
                                  <td className="px-4 py-2">
                                    <div className="flex items-center gap-3">
                                      <ImageViewer
                                        imageUrl={product.image}
                                        alt={product.name}
                                        size="size-10"
                                      />
                                      <div className="min-w-0">
                                        <p className="text-gray-900">
                                          {product.name}
                                        </p>
                                        {product.size ? (
                                          <p className="text-xs text-gray-500">
                                            {product.size}
                                          </p>
                                        ) : null}
                                      </div>
                                    </div>
                                  </td>
                                  <td className={reportTdClass}>
                                    {stripSkuPrefix(product.productId)}
                                  </td>
                                  <td className={`${reportTdClass} text-right`}>
                                    <span className="font-medium text-gray-900">
                                      {formatNumber(product.totalQuantity)}
                                    </span>
                                    <div
                                      aria-hidden
                                      className="mt-1 ml-auto h-1 w-16 rounded-full bg-gray-100"
                                    >
                                      <div
                                        className="ml-auto h-full rounded-full bg-brand-600"
                                        style={{
                                          width: `${
                                            topQuantity
                                              ? Math.min(
                                                  (product.totalQuantity /
                                                    topQuantity) *
                                                    100,
                                                  100,
                                                )
                                              : 0
                                          }%`,
                                        }}
                                      />
                                    </div>
                                  </td>
                                  <td className={`${reportTdClass} text-right`}>
                                    {formatTaka(product.price)}
                                  </td>
                                  <td className={`${reportTdClass} text-right`}>
                                    {formatTaka(product.totalDiscountedRevenue)}
                                  </td>
                                  <td className={`${reportTdClass} text-right`}>
                                    {formatTaka(product.totalProfit)}
                                  </td>
                                  <td className="px-4 py-2 text-right">
                                    <Link
                                      to={productReportUrl(product.productId)}
                                      aria-label={`Report for ${product.name}`}
                                      className={buttonClass("ghost", "sm")}
                                    >
                                      Report
                                    </Link>
                                  </td>
                                </tr>
                              ),
                            )}
                      </tbody>
                    );
                  })}
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductWiseSalesReportOverview;
