import {
  Button,
  Column,
  DataTable,
  EmptyState,
  ErrorState,
  FilterBar,
  Panel,
  Segmented,
  StatStrip,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { getProductWiseSalesSummeryApi } from "@/services/dashboardServices";
import {
  CategoryWiseSalesSummary,
  ProductWiseSalesSummary,
} from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { FiChevronRight } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import {
  formatNumber,
  formatTaka,
  parseInputValue,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ReportSectionHeader from "../ReusableComponents/ReportsUI/ReportSectionHeader";
import { REPORT_QUERY } from "../ReusableComponents/ReportsUI/reportQuery";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
import ReportTabs from "../ReportsPageComponents/ReportTabs";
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

/** Categories and their products share one table, so the columns line up. */
type ReportRow =
  | { kind: "category"; category: CategoryWiseSalesSummary }
  | { kind: "product"; product: ProductWiseSalesSummary; position: number };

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

  const { data, isLoading, isError, isFetching, refetch } = useQuery(getKey(), api, REPORT_QUERY);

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

  const allCollapsed =
    categories.length > 0 &&
    categories.every((category) => collapsedCategories[category.category]);

  const rows = categories.flatMap<ReportRow>((category) => [
    { kind: "category", category },
    ...(collapsedCategories[category.category]
      ? []
      : category.products.map((product, index) => ({
          kind: "product" as const,
          product,
          position: index + 1,
        }))),
  ]);

  const columns: Column<ReportRow>[] = [
    {
      key: "product",
      header: "Product",
      sticky: "left",
      cell: (row) => {
        if (row.kind === "category") {
          const { category, products } = row.category;
          const isCollapsed = collapsedCategories[category];
          return (
            <Button
              size="sm"
              variant="ghost"
              aria-expanded={!isCollapsed}
              onClick={() => toggleCategory(category)}
              className="-ml-2.5"
            >
              <FiChevronRight
                aria-hidden
                className={`size-4 text-gray-500 transition-transform duration-150 ${
                  isCollapsed ? "" : "rotate-90"
                }`}
              />
              {category || "Uncategorised"}
              <span className="text-xs font-normal text-gray-500">
                {formatNumber(products.length)}{" "}
                {products.length === 1 ? "product" : "products"}
              </span>
            </Button>
          );
        }
        const { product, position } = row;
        return (
          <div className="flex items-center gap-3">
            <span className="w-6 shrink-0 text-right text-xs text-gray-500 tabular-nums">
              {position}
            </span>
            <ImageViewer
              imageUrl={product.image}
              alt={product.name}
              size="size-9"
            />
            <div className="max-w-80 min-w-0">
              <Link
                to={productReportUrl(product.productId)}
                title={product.name}
                className="block truncate rounded-sm font-medium text-gray-900 underline-offset-2 hover:text-brand-600 hover:underline"
              >
                {product.name}
              </Link>
              {product.variantLabel ? (
                <p className="text-xs text-gray-500">{product.variantLabel}</p>
              ) : null}
            </div>
          </div>
        );
      },
    },
    {
      key: "sku",
      header: "SKU",
      cell: (row) =>
        row.kind === "product" ? stripSkuPrefix(row.product.productId) : <></>,
    },
    {
      key: "units",
      header: "Units",
      align: "right",
      cell: (row) =>
        row.kind === "category" ? (
          formatNumber(row.category.totalQuantity)
        ) : (
          <>
            <span className="font-medium text-gray-900">
              {formatNumber(row.product.totalQuantity)}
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
                          (row.product.totalQuantity / topQuantity) * 100,
                          100,
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </>
        ),
    },
    {
      key: "price",
      header: "Price",
      align: "right",
      cell: (row) =>
        row.kind === "product" ? formatTaka(row.product.price) : <></>,
    },
    {
      key: "revenue",
      header: "Revenue",
      align: "right",
      cell: (row) =>
        formatTaka(
          (row.kind === "category" ? row.category : row.product)
            .totalDiscountedRevenue,
        ),
    },
    {
      key: "profit",
      header: "Profit",
      align: "right",
      cell: (row) =>
        formatTaka(
          (row.kind === "category" ? row.category : row.product).totalProfit,
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <ReportTabs active="products" />
      <ReportSectionHeader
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
        <Panel flush>
          <ErrorState
            message="Product sales could not be loaded."
            onRetry={() => refetch()}
          />
        </Panel>
      ) : (
        <div
          aria-busy={isFetching}
          className={`transition-opacity duration-150 ${isFetching ? "opacity-60" : ""}`}
        >
          <StatStrip
            className="mb-5"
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

          <FilterBar
            search={{
              value: searchTerm,
              onSubmit: setSearchTerm,
              live: true,
              placeholder: "Product name or SKU",
              "aria-label": "Search by product name or SKU",
              className: "w-full sm:w-72",
            }}
            actions={
              <>
                <span className="text-xs text-gray-500">Sort by</span>
                <Segmented
                  label="Sort by"
                  value={sortKey}
                  onChange={setSortKey}
                  options={SORT_OPTIONS}
                />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setAllCollapsed(!allCollapsed)}
                >
                  {allCollapsed ? "Expand all" : "Collapse all"}
                </Button>
              </>
            }
          />

          <DataTable
            label="Product sales by category"
            rows={rows}
            rowKey={(row, index) =>
              row.kind === "category"
                ? `category-${row.category.category}`
                : `${row.product.productId}-${row.product.variantLabel}-${index}`
            }
            rowClassName={(row) =>
              row.kind === "category" ? "bg-gray-50! font-medium" : ""
            }
            columns={columns}
            minWidth={880}
            empty={
              <EmptyState
                title={
                  searchTerm ? "No matching products" : "No sales in this range"
                }
                message={
                  searchTerm
                    ? "No product matches your search in this range."
                    : "Try a wider date range or a different order status."
                }
              />
            }
          />
        </div>
      )}
    </div>
  );
};

export default ProductWiseSalesReportOverview;
