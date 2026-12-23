import ExportMetaCatalogueButton from "./ExportMetaCatalogueButton";
import {
  ActiveChip,
  SearchField,
  SelectField,
} from "@/Components/ReusableComponents/FilterControls/FilterControls";
import { AdminProductOverview } from "@/services/adminProductsServices";
import { useState } from "react";
import { FiFileText, FiHash, FiPlus, FiSliders } from "react-icons/fi";
import { Link } from "react-router-dom";
import { ROUTES } from "@/Routes";
import { Button, PageHeader, StatStrip, Toolbar, buttonClass } from "../ui";

export type ProductFilterKey =
  | "id"
  | "name"
  | "brand"
  | "productType"
  | "category"
  | "showInHome"
  | "stock";

export type ProductFilterValues = Record<ProductFilterKey, string>;

type SelectOption = { value: string; label: string };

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

const LABELS: Record<ProductFilterKey, string> = {
  id: "ID",
  name: "Name",
  brand: "Brand",
  productType: "Type",
  category: "Category",
  showInHome: "Show in home",
  stock: "Stock",
};

const taka = (n = 0) => {
  if (n >= 10000000) return `৳${(n / 10000000).toFixed(2)}Cr`;
  if (n >= 100000) return `৳${(n / 100000).toFixed(1)}L`;
  return `৳${Math.round(n).toLocaleString("en-IN")}`;
};

const ProductsOverview = ({
  overview,
  stock,
  onStock,
}: {
  overview?: AdminProductOverview;
  stock: string;
  onStock: (value: string) => void;
}) => {
  const pct = (n: number) =>
    overview?.totalProducts
      ? `${Math.round((n / overview.totalProducts) * 100)}% of products`
      : "";
  const hint = (text: string) =>
    text ? <span className="max-sm:hidden">{text}</span> : undefined;
  const toggle = (value: string) => onStock(stock === value ? "" : value);
  const count = (n?: number) => (n === undefined ? "..." : n.toLocaleString());

  return (
    <StatStrip
      // One swipeable row on phones, so the products start higher up.
      className="mb-3 max-sm:flex max-sm:overflow-x-auto max-sm:[scrollbar-width:none] max-sm:[&>*]:shrink-0 max-sm:[&>*]:py-2"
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
          hint: hint(pct(overview?.inStock ?? 0)),
          active: stock === "IN STOCK",
          onClick: () => toggle("IN STOCK"),
        },
        {
          key: "low",
          label: overview
            ? `Low stock (1 to ${overview.lowStockThreshold - 1})`
            : "Low stock",
          value: count(overview?.lowStock),
          hint: hint(pct(overview?.lowStock ?? 0)),
          active: stock === "RUNNING LOW",
          onClick: () => toggle("RUNNING LOW"),
        },
        {
          key: "out",
          label: "Out of stock",
          value: count(overview?.outOfStock),
          hint: hint(pct(overview?.outOfStock ?? 0)),
          active: stock === "OUT OF STOCK",
          onClick: () => toggle("OUT OF STOCK"),
        },
        {
          key: "units",
          label: "Units in stock",
          value: count(overview?.totalUnits),
        },
        {
          key: "value",
          label: "Stock value (cost)",
          value: overview ? taka(overview.stockCostValue) : "...",
          hint: overview
            ? hint(`Sale value ${taka(overview.stockSaleValue)}`)
            : undefined,
        },
      ]}
    />
  );
};

/* --------------------------------- filter bar -------------------------------- */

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
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const active = (Object.keys(LABELS) as ProductFilterKey[]).filter((k) => values[k]);

  // Chips show the readable name, not the slug.
  const optionsFor: Partial<Record<ProductFilterKey, SelectOption[]>> = {
    brand: brandOptions,
    productType: typeOptions,
    category: categoryOptions,
    showInHome: showInHomeOptions,
    stock: stockOptions,
  };
  const labelFor = (key: ProductFilterKey) =>
    optionsFor[key]?.find((o) => o.value === values[key])?.label ?? values[key];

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
        }
      />

      <ProductsOverview
        overview={overview}
        stock={values.stock}
        onStock={(v) => onChange("stock", v)}
      />

      <Toolbar>
        <Button
          size="sm"
          className="md:hidden"
          icon={<FiSliders aria-hidden />}
          aria-expanded={isMobileOpen}
          onClick={() => setIsMobileOpen((o) => !o)}
        >
          {active.length ? `Filters (${active.length})` : "Filters"}
        </Button>
        <div
          className={`${isMobileOpen ? "grid" : "hidden"} w-full grid-cols-1 gap-2 sm:grid-cols-2 md:flex md:flex-wrap md:items-center`}
        >
          <SearchField
            placeholder="Product name"
            value={values.name}
            onSubmit={(v) => onChange("name", v)}
            className="md:w-52"
          />
          <SearchField
            icon={FiHash}
            placeholder="Product ID"
            value={values.id}
            onSubmit={(v) => onChange("id", v)}
            className="md:w-36"
          />
          <SelectField
            value={values.brand}
            allLabel="All brands"
            options={brandOptions}
            onChange={(v) => onChange("brand", v)}
            className="md:w-36"
          />
          <SelectField
            value={values.productType}
            allLabel="All types"
            options={typeOptions}
            onChange={(v) => onChange("productType", v)}
            className="md:w-32"
          />
          <SelectField
            value={values.category}
            allLabel="All categories"
            options={categoryOptions}
            onChange={(v) => onChange("category", v)}
            className="md:w-40"
          />
          <SelectField
            value={values.showInHome}
            allLabel="Home: any"
            options={showInHomeOptions.map((o) => ({
              ...o,
              label: `Home: ${o.label}`,
            }))}
            onChange={(v) => onChange("showInHome", v)}
            className="md:w-32"
          />
          <SelectField
            value={values.stock}
            allLabel="All stock"
            options={stockOptions}
            onChange={(v) => onChange("stock", v)}
            className="md:w-36"
          />
        </div>
        {active.length > 0 ? (
          <div className="flex w-full flex-wrap items-center gap-1.5">
            {active.map((key) => (
              <ActiveChip
                key={key}
                label={LABELS[key]}
                value={labelFor(key)}
                onRemove={() => onChange(key, "")}
              />
            ))}
            <Button variant="ghost" size="sm" onClick={onClear}>
              Clear all
            </Button>
          </div>
        ) : null}
      </Toolbar>
    </>
  );
};

export default ProductsFilterBar;
