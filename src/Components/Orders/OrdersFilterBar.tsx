import { Option } from "@/Components/utils/filterOptionData";
import {
  ActiveChip,
  SearchField,
  SelectField,
} from "@/Components/ReusableComponents/FilterControls/FilterControls";
import { ReactNode, useState } from "react";
import {
  FiActivity,
  FiGlobe,
  FiHash,
  FiPhone,
  FiRotateCcw,
  FiSliders,
  FiUser,
  FiUsers,
} from "react-icons/fi";

export type OrderFilterKey =
  | "phoneNumber"
  | "name"
  | "orderId"
  | "orderStatus"
  | "createdFrom"
  | "customerSource";

export type OrderFilterValues = Record<OrderFilterKey, string>;

interface Props {
  values: OrderFilterValues;
  statusOptions: Option[];
  createdFromOptions?: string[];
  customerSourceOptions?: string[];
  totalCount?: number;
  onChange: (key: OrderFilterKey, value: string) => void;
  onClear: () => void;
}

const LABELS: Record<OrderFilterKey, string> = {
  phoneNumber: "Phone",
  name: "Name",
  orderId: "Order",
  orderStatus: "Status",
  createdFrom: "Order source",
  customerSource: "Customer source",
};

/* ---------------------------------- bar ----------------------------------- */

const OrdersFilterBar = ({
  values,
  statusOptions,
  createdFromOptions = [],
  customerSourceOptions = [],
  totalCount,
  onChange,
  onClear,
}: Props) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const active = (Object.keys(LABELS) as OrderFilterKey[]).filter(
    (key) => values[key]
  );
  const toOptions = (list: string[]) => list.map((v) => ({ value: v, label: v }));

  const fields = (layout: "desktop" | "mobile"): ReactNode => {
    const w = (desktop: string) => (layout === "desktop" ? desktop : "w-full");
    return (
      <>
        <SearchField
          icon={FiPhone}
          placeholder="Phone number"
          inputMode="numeric"
          value={values.phoneNumber}
          onSubmit={(v) => onChange("phoneNumber", v)}
          className={w("w-[160px] xl:w-[175px]")}
        />
        <SearchField
          icon={FiUser}
          placeholder="Customer name"
          value={values.name}
          onSubmit={(v) => onChange("name", v)}
          className={w("w-[160px] xl:w-[175px]")}
        />
        <SearchField
          icon={FiHash}
          placeholder="Order ID"
          value={values.orderId}
          onSubmit={(v) => onChange("orderId", v)}
          className={w("w-[140px] xl:w-[155px]")}
        />
        {layout === "desktop" && <span className="mx-0.5 hidden h-6 w-px bg-gray-200 lg:block" />}
        <SelectField
          icon={FiActivity}
          value={values.orderStatus}
          allLabel="All statuses"
          options={statusOptions.map((o) => ({ value: String(o.value), label: String(o.label) }))}
          onChange={(v) => onChange("orderStatus", v)}
          className={w("w-[150px]")}
        />
        <SelectField
          icon={FiGlobe}
          value={values.createdFrom}
          allLabel="All order sources"
          options={toOptions(createdFromOptions)}
          onChange={(v) => onChange("createdFrom", v)}
          className={w("w-[165px]")}
        />
        <SelectField
          icon={FiUsers}
          value={values.customerSource}
          allLabel="All customer sources"
          options={toOptions(customerSourceOptions)}
          onChange={(v) => onChange("customerSource", v)}
          className={w("w-[175px]")}
        />
      </>
    );
  };

  return (
    <div className="mb-2">
      {/* Desktop */}
      <div className="hidden rounded-xl border border-gray-100 bg-white p-2 shadow-sm md:block">
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-1 flex items-baseline gap-2 pl-1">
            <h1 className="text-lg font-bold text-gray-900">Orders</h1>
            {typeof totalCount === "number" && (
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                {totalCount.toLocaleString()}
              </span>
            )}
          </div>
          {fields("desktop")}
          <button
            type="button"
            onClick={onClear}
            disabled={!active.length}
            className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gray-500"
          >
            <FiRotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
        {active.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-dashed border-gray-100 pt-2">
            <span className="text-[11px] text-gray-400">Filtered by</span>
            {active.map((key) => (
              <ActiveChip
                key={key}
                label={LABELS[key]}
                value={values[key]}
                onRemove={() => onChange(key, "")}
              />
            ))}
          </div>
        )}
      </div>

      {/* Mobile */}
      <div className="md:hidden">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-bold text-gray-900">Orders</h1>
          {typeof totalCount === "number" && (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
              {totalCount.toLocaleString()}
            </span>
          )}
          <button
            type="button"
            onClick={() => setIsMobileOpen((open) => !open)}
            className={`ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${
              isMobileOpen || active.length
                ? "border-[#8a1538] bg-[#8a1538] text-white"
                : "border-gray-200 bg-white text-gray-700"
            }`}
          >
            <FiSliders className="h-3.5 w-3.5" /> Filters
            {active.length > 0 && (
              <span className="rounded-full bg-white px-1.5 text-[10px] font-bold text-[#8a1538]">
                {active.length}
              </span>
            )}
          </button>
        </div>

        {!isMobileOpen && active.length > 0 && (
          <div className="mt-2 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-1">
            {active.map((key) => (
              <ActiveChip
                key={key}
                label={LABELS[key]}
                value={values[key]}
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
                <FiRotateCcw className="h-3.5 w-3.5" /> Reset all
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
  );
};

export default OrdersFilterBar;
