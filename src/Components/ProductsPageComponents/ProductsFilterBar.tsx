import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { canOpenPage } from "@/Layouts/pageAccess";
import { ROUTES } from "@/Routes";
import { AdminProductOverview } from "@/services/adminProductsServices";
import { useContext, useState } from "react";
import { FiFileText, FiHash, FiPlus, FiSliders } from "react-icons/fi";
import { Link } from "react-router-dom";
import {
  Button,
  buttonClass,
  Combobox,
  FilterBar,
  FilterSelect,
  formatCompact,
  formatNumber,
  PageHeader,
  Popover,
  SearchField,
  SelectField,
  SelectOption,
  StatStrip,
} from "../ui";
import ExportMetaCatalogueButton from "./ExportMetaCatalogueButton";

export type ProductFilterKey =
  | "id"
  | "name"
  | "brand"
  | "productType"
  | "category"
  | "showInHome"
  | "stock";

export type ProductFilterValues = Record<ProductFilterKey, string>;

interface Props {
  values: ProductFilterValues;
  brandOptions: SelectOption[];
  typeOptions: SelectOption[];
  categoryOptions: SelectOption[];
  showInHomeOptions: SelectOption[];
  stockOptions: SelectOption[];
  overview?: AdminProductOverview;
  totalCount?: number;
  onChange: (key: ProductFilterKey, value: string) => void;
  onClear: () => void;
  onDownloadPdf: () => void;
}

/** Stock figures of the filtered products; four of them also filter the list. */
const ProductsOverview = ({
  overview,
  stock,
  onStock,
}: {
  overview?: AdminProductOverview;
  stock: string;
  onStock: (value: string) => void;
}) => {
  const count = (value?: number) =>
    value === undefined ? "–" : formatNumber(value);
  const hint = (text: string) =>
    text ? <span className="max-sm:hidden">{text}</span> : undefined;
  const share = (value = 0) =>
    hint(
      overview?.totalProducts
        ? `${Math.round((value / overview.totalProducts) * 100)}% of products`
        : "",
    );
  const stockItem = (value: string) => ({
    active: stock === value,
    onClick: () => onStock(stock === value ? "" : value),
  });

  return (
    <StatStrip
      // One swipeable row on phones, so the products start higher up.
      className="mb-3 max-sm:overflow-x-auto max-sm:[scrollbar-width:none] max-sm:[&>div]:flex max-sm:[&>div]:w-max max-sm:[&>div>*]:py-2"
      items={[
        {
          key: "total",
          label: "Total products",
          value: count(overview?.totalProducts),
          hint: hint(
            overview?.unavailable
              ? `${overview.unavailable} marked unavailable`
              : "All listed products",
          ),
          active: !stock,
          onClick: () => onStock(""),
        },
        {
          key: "in",
          label: "In stock",
          value: count(overview?.inStock),
          hint: share(overview?.inStock),
          ...stockItem("IN STOCK"),
        },
        {
          key: "low",
          label: overview
            ? `Low stock (1 to ${overview.lowStockThreshold - 1})`
            : "Low stock",
          value: count(overview?.lowStock),
          hint: share(overview?.lowStock),
          ...stockItem("RUNNING LOW"),
        },
        {
          key: "out",
          label: "Out of stock",
          value: count(overview?.outOfStock),
          hint: share(overview?.outOfStock),
          ...stockItem("OUT OF STOCK"),
        },
        {
          key: "units",
          label: "Units in stock",
          value: count(overview?.totalUnits),
        },
        {
          key: "value",
          label: "Stock value (cost)",
          value: overview ? `৳${formatCompact(overview.stockCostValue)}` : "–",
          hint: overview
            ? hint(`Sale value ৳${formatCompact(overview.stockSaleValue)}`)
            : undefined,
        },
      ]}
    />
  );
};

/** Title, stock overview and filters of the products list. */
const ProductsFilterBar = ({
  values,
  brandOptions,
  typeOptions,
  categoryOptions,
  showInHomeOptions,
  stockOptions,
  overview,
  totalCount,
  onChange,
  onClear,
  onDownloadPdf,
}: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const canEdit = canOpenPage(ROUTES.PRODUCTS.ADD_NEW, "", userDetails?.role ?? "");
  const [isOpen, setIsOpen] = useState(false);
  const activeCount = Object.values(values).filter(Boolean).length;
  const foldedCount = activeCount - (values.name ? 1 : 0);
  const labelOf = (options: SelectOption[], value: string) =>
    options.find((option) => String(option.value) === value)?.label ?? value;
  // The two that live in the popover, so an applied one is still visible.
  const hiddenFilters = [
    {
      key: "productType" as const,
      label: "Type",
      value: labelOf(typeOptions, values.productType),
    },
    {
      key: "showInHome" as const,
      label: "In home",
      value: labelOf(showInHomeOptions, values.showInHome),
    },
  ].filter(({ key }) => values[key]);
  // On a phone, all but the name search fold away.
  const fold = isOpen ? "" : "max-sm:hidden";

  return (
    <>
      <PageHeader
        title="Products"
        count={totalCount}
        actions={
          <>
            <Button
              icon={<FiFileText aria-hidden />}
              title="Download the product list as a PDF"
              className="max-sm:w-9 max-sm:px-0"
              onClick={onDownloadPdf}
            >
              <span className="max-sm:sr-only">PDF</span>
            </Button>
            {canEdit ? (
              <>
                {/* All products as a Meta (Facebook/Instagram) catalogue CSV. */}
                <ExportMetaCatalogueButton className="max-sm:w-9 max-sm:px-0" />
                <Link
                  to={ROUTES.PRODUCTS.ADD_NEW}
                  className={buttonClass("primary")}
                >
                  <FiPlus aria-hidden />
                  Add product
                </Link>
              </>
            ) : null}
          </>
        }
      />

      <ProductsOverview
        overview={overview}
        stock={values.stock}
        onStock={(value) => onChange("stock", value)}
      />

      <FilterBar
        search={{
          placeholder: "Product name",
          value: values.name,
          onSubmit: (value) => onChange("name", value),
          className: "min-w-0 max-sm:flex-1 sm:w-44",
        }}
        active={hiddenFilters.map((filter) => ({
          ...filter,
          onRemove: () => onChange(filter.key, ""),
        }))}
        onClear={
          activeCount
            ? () => {
                onClear();
                setIsOpen(false);
              }
            : undefined
        }
      >
        <Button
          size="sm"
          className="sm:hidden"
          icon={<FiSliders aria-hidden />}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
        >
          Filters{foldedCount ? ` (${foldedCount})` : ""}
        </Button>
        <SearchField
          icon={<FiHash />}
          placeholder="Product ID"
          value={values.id}
          onSubmit={(value) => onChange("id", value)}
          className={`w-full sm:w-36 ${fold}`}
        />
        <Combobox
          filter
          clearable
          size="sm"
          aria-label="Brand"
          placeholder="All brands"
          value={values.brand}
          valueLabel={values.brand}
          options={brandOptions}
          onChange={(value) => onChange("brand", value)}
          className={`w-full sm:w-40 ${fold}`}
        />
        <Combobox
          filter
          clearable
          size="sm"
          aria-label="Category"
          placeholder="All categories"
          value={values.category}
          valueLabel={values.category}
          options={categoryOptions}
          onChange={(value) => onChange("category", value)}
          className={`w-full sm:w-40 ${fold}`}
        />
        <FilterSelect
          value={values.stock}
          allLabel="All stock"
          options={stockOptions}
          onChange={(value) => onChange("stock", value)}
          className={`w-full sm:w-36 ${fold}`}
        />
        <Popover
          label="More filters"
          className="flex w-64 flex-col gap-4 p-4"
          trigger={
            <Button size="sm" icon={<FiSliders aria-hidden />} className={fold}>
              More filters
            </Button>
          }
        >
          <SelectField
            label="Main category"
            size="sm"
            value={values.productType}
            options={[{ value: "", label: "All types" }, ...typeOptions]}
            onChange={(event) => onChange("productType", event.target.value)}
          />
          <SelectField
            label="Shown in home"
            size="sm"
            value={values.showInHome}
            options={[{ value: "", label: "Any" }, ...showInHomeOptions]}
            onChange={(event) => onChange("showInHome", event.target.value)}
          />
        </Popover>
      </FilterBar>
    </>
  );
};

export default ProductsFilterBar;
