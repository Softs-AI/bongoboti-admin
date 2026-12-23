import { Option } from "@/Components/utils/filterOptionData";
import {
  ActiveChip,
  SearchField,
  SelectField,
} from "@/Components/ReusableComponents/FilterControls/FilterControls";
import { Button, PageHeader } from "@/Components/ui";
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
  headerActions?: ReactNode;
}

const LABELS: Record<OrderFilterKey, string> = {
  phoneNumber: "Phone",
  name: "Name",
  orderId: "Order",
  orderStatus: "Status",
  createdFrom: "Order source",
  customerSource: "Customer source",
};



const OrdersFilterBar = ({
  values,
  statusOptions,
  createdFromOptions = [],
  customerSourceOptions = [],
  totalCount,
  onChange,
  onClear,
  headerActions,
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

  const chips = active.map((key) => (
    <ActiveChip
      key={key}
      label={LABELS[key]}
      value={values[key]}
      onRemove={() => onChange(key, "")}
    />
  ));

  return (
    <div className="mb-1">
      <PageHeader
        title="Orders"
        count={totalCount?.toLocaleString()}
        actions={
          <>
            <Button
              className="md:hidden"
              icon={<FiSliders aria-hidden />}
              aria-expanded={isMobileOpen}
              onClick={() => setIsMobileOpen((open) => !open)}
            >
              Filters{active.length ? ` (${active.length})` : ""}
            </Button>
            {headerActions}
          </>
        }
      />

      {/* From md the filters are one toolbar; below it they open on demand. */}
      <div className="hidden flex-wrap items-center gap-2 md:flex">
        {fields("desktop")}
      </div>
      {isMobileOpen ? (
        <div className="mb-2 grid grid-cols-1 gap-2 sm:grid-cols-2 md:hidden">
          {fields("mobile")}
        </div>
      ) : null}

      {active.length > 0 ? (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {chips}
          <Button
            variant="ghost"
            size="sm"
            icon={<FiRotateCcw aria-hidden />}
            onClick={() => {
              onClear();
              setIsMobileOpen(false);
            }}
          >
            Clear all
          </Button>
        </div>
      ) : null}
    </div>
  );
};

export default OrdersFilterBar;
