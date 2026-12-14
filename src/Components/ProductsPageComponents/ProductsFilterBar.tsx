import ExportMetaCatalogueButton from "./ExportMetaCatalogueButton";
import {
  ActiveChip,
  SearchField,
  SelectField,
} from "@/Components/ReusableComponents/FilterControls/FilterControls";
import { AdminProductOverview } from "@/services/adminProductsServices";
import { ReactNode, useState } from "react";
import { IconType } from "react-icons";
import {
  FiAlertTriangle,
  FiBox,
  FiCheckCircle,
  FiDollarSign,
  FiDownload,
  FiEye,
  FiGrid,
  FiHash,
  FiLayers,
  FiPackage,
  FiRotateCcw,
  FiSliders,
  FiTag,
  FiType,
  FiXCircle,
} from "react-icons/fi";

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

/* ------------------------------ overview tiles ------------------------------ */

const Tile = ({
  icon: Icon,
  label,
  value,
  hint,
  tone,
  active,
  onClick,
}: {
  icon: IconType;
  label: string;
  value: ReactNode;
  hint?: string;
  tone: string;
  active?: boolean;
  onClick?: () => void;
}) => {
  const body = (
    <>
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${tone}`}
      >
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 text-left">
        <span className="block truncate text-[11px] font-medium text-gray-500">
          {label}
        </span>
        <span className="block text-lg leading-tight font-bold text-gray-900">
          {value}
        </span>
        {hint && (
          <span className="block truncate text-[10px] text-gray-400">{hint}</span>
        )}
      </span>
    </>
  );
  const cls = `flex min-w-[150px] flex-1 items-center gap-2.5 rounded-xl border bg-white p-2.5 shadow-sm transition ${
    active
      ? "border-[#8a1538] ring-2 ring-[#8a1538]/20"
      : "border-gray-100"
  }`;
  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      title={active ? "Click to clear this filter" : `Show ${label.toLowerCase()} products`}
      className={`${cls} cursor-pointer hover:-translate-y-px hover:shadow-md`}
    >
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  );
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
  if (!overview) {
    return (
      <div className="mb-2 flex gap-2 overflow-x-auto">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-[62px] min-w-[150px] flex-1 animate-pulse rounded-xl bg-gray-100" />
        ))}
      </div>
    );
  }
  const pct = (n: number) =>
    overview.totalProducts ? `${Math.round((n / overview.totalProducts) * 100)}% of products` : "";
  const toggle = (value: string) => onStock(stock === value ? "" : value);

  return (
    <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
      <Tile
        icon={FiPackage}
        label="Total products"
        value={overview.totalProducts.toLocaleString()}
        hint={overview.unavailable ? `${overview.unavailable} marked unavailable` : "All listed products"}
        tone="bg-[#8a1538]/10 text-[#8a1538]"
        active={!stock}
        onClick={() => onStock("")}
      />
      <Tile
        icon={FiCheckCircle}
        label="In stock"
        value={overview.inStock.toLocaleString()}
        hint={pct(overview.inStock)}
        tone="bg-emerald-50 text-emerald-600"
        active={stock === "IN STOCK"}
        onClick={() => toggle("IN STOCK")}
      />
      <Tile
        icon={FiAlertTriangle}
        label={`Low stock (1–${overview.lowStockThreshold - 1})`}
        value={<span className="text-amber-600">{overview.lowStock.toLocaleString()}</span>}
        hint={pct(overview.lowStock)}
        tone="bg-amber-50 text-amber-600"
        active={stock === "RUNNING LOW"}
        onClick={() => toggle("RUNNING LOW")}
      />
      <Tile
        icon={FiXCircle}
        label="Out of stock"
        value={<span className="text-red-600">{overview.outOfStock.toLocaleString()}</span>}
        hint={pct(overview.outOfStock)}
        tone="bg-red-50 text-red-600"
        active={stock === "OUT OF STOCK"}
        onClick={() => toggle("OUT OF STOCK")}
      />
      <Tile
        icon={FiBox}
        label="Units in stock"
        value={overview.totalUnits.toLocaleString()}
        tone="bg-sky-50 text-sky-600"
      />
      <Tile
        icon={FiDollarSign}
        label="Stock value (cost)"
        value={taka(overview.stockCostValue)}
        hint={`Sale value ${taka(overview.stockSaleValue)}`}
        tone="bg-violet-50 text-violet-600"
      />
    </div>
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

  const fields = (layout: "desktop" | "mobile") => {
    const w = (desktop: string) => (layout === "desktop" ? desktop : "w-full");
    return (
      <>
        <SearchField
          icon={FiHash}
          placeholder="Product ID"
          value={values.id}
          onSubmit={(v) => onChange("id", v)}
          className={w("min-w-[92px] flex-[0.9]")}
        />
        <SearchField
          icon={FiType}
          placeholder="Product name"
          value={values.name}
          onSubmit={(v) => onChange("name", v)}
          className={w("min-w-[120px] flex-[1.3]")}
        />
        {layout === "desktop" && <span className="mx-0.5 hidden h-6 w-px bg-gray-200 lg:block" />}
        <SelectField
          icon={FiTag}
          value={values.brand}
          allLabel="All brands"
          options={brandOptions}
          onChange={(v) => onChange("brand", v)}
          className={w("min-w-[100px] flex-1")}
        />
        <SelectField
          icon={FiLayers}
          value={values.productType}
          allLabel="All types"
          options={typeOptions}
          onChange={(v) => onChange("productType", v)}
          className={w("min-w-[95px] flex-1")}
        />
        <SelectField
          icon={FiGrid}
          value={values.category}
          allLabel="All categories"
          options={categoryOptions}
          onChange={(v) => onChange("category", v)}
          className={w("min-w-[100px] flex-1")}
        />
        <SelectField
          icon={FiEye}
          value={values.showInHome}
          allLabel="Home: any"
          options={showInHomeOptions.map((o) => ({ ...o, label: `Home: ${o.label}` }))}
          onChange={(v) => onChange("showInHome", v)}
          className={w("min-w-[95px] flex-[0.9]")}
        />
        <SelectField
          icon={FiBox}
          value={values.stock}
          allLabel="All stock"
          options={stockOptions}
          onChange={(v) => onChange("stock", v)}
          className={w("min-w-[95px] flex-1")}
        />
      </>
    );
  };

  const pdfButton = (
    <button
      type="button"
      onClick={onDownloadPdf}
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#8a1538]/40 px-2.5 text-xs font-semibold text-[#6b1030] transition hover:bg-[#8a1538] hover:text-white"
    >
      <FiDownload className="size-3.5" /> PDF
    </button>
  );
  // All products as a Meta (Facebook/Instagram) catalogue CSV.
  const metaButton = (
    <ExportMetaCatalogueButton className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#8a1538]/40 px-2.5 text-xs font-semibold text-[#6b1030] transition hover:bg-[#8a1538] hover:text-white disabled:opacity-60" />
  );

  return (
    <div>
      <ProductsOverview
        overview={overview}
        stock={values.stock}
        onStock={(v) => onChange("stock", v)}
      />

      <div className="mb-2">
        {/* Desktop */}
        <div className="hidden rounded-xl border border-gray-100 bg-white p-2 shadow-sm md:block">
          <div className="flex flex-nowrap items-center gap-1.5">
            <h1 className="mr-0.5 shrink-0 pl-1 text-lg font-bold text-gray-900">Products</h1>
            {fields("desktop")}
            <div className="flex shrink-0 items-center gap-1">
              {pdfButton}
              {metaButton}
              <button
                type="button"
                onClick={onClear}
                disabled={!active.length}
                title="Reset filters"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gray-500"
              >
                <FiRotateCcw className="size-3.5" />
                <span className="hidden 2xl:inline">Reset</span>
              </button>
            </div>
          </div>
          {active.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-dashed border-gray-100 pt-2">
              <span className="text-[11px] text-gray-400">Filtered by</span>
              {active.map((key) => (
                <ActiveChip
                  key={key}
                  label={LABELS[key]}
                  value={labelFor(key)}
                  onRemove={() => onChange(key, "")}
                />
              ))}
            </div>
          )}
        </div>

        {/* Mobile */}
        <div className="md:hidden">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-gray-900">Products</h1>
            <div className="ml-auto flex items-center gap-2">
              {pdfButton}
              {metaButton}
              <button
                type="button"
                onClick={() => setIsMobileOpen((o) => !o)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${
                  isMobileOpen || active.length
                    ? "border-[#8a1538] bg-[#8a1538] text-white"
                    : "border-gray-200 bg-white text-gray-700"
                }`}
              >
                <FiSliders className="size-3.5" /> Filters
                {active.length > 0 && (
                  <span className="rounded-full bg-white px-1.5 text-[10px] font-bold text-[#8a1538]">
                    {active.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {!isMobileOpen && active.length > 0 && (
            <div className="mt-2 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-1">
              {active.map((key) => (
                <ActiveChip
                  key={key}
                  label={LABELS[key]}
                  value={labelFor(key)}
                  onRemove={() => onChange(key, "")}
                />
              ))}
            </div>
          )}

          {isMobileOpen && (
            <div className="mt-2 rounded-xl border border-gray-100 bg-white p-3 shadow-lg">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{fields("mobile")}</div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClear();
                    setIsMobileOpen(false);
                  }}
                  disabled={!active.length}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40"
                >
                  <FiRotateCcw className="size-3.5" /> Reset all
                </button>
                <button
                  type="button"
                  onClick={() => setIsMobileOpen(false)}
                  className="h-9 rounded-lg bg-gray-900 px-4 text-xs font-semibold text-white"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsFilterBar;
