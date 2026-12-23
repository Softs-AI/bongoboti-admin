import { Button, FilterBar, FilterSelect, SearchField } from "@/Components/ui";
import { Option } from "@/Components/utils/filterOptionData";
import { useState } from "react";
import { FiHash, FiPhone, FiSliders, FiUser } from "react-icons/fi";

export type OrderFilterKey =
  | "phoneNumber"
  | "name"
  | "orderId"
  | "orderStatus"
  | "createdFrom"
  | "customerSource";

export type OrderFilterValues = Partial<Record<OrderFilterKey, string>>;

interface Props {
  values: OrderFilterValues;
  onChange: (key: OrderFilterKey, value: string) => void;
  onClear: () => void;
  /** Leave out where the status is chosen elsewhere, e.g. in tabs. */
  statusOptions?: Option[];
  /** Leave both out on lists that don't filter by source. */
  createdFromOptions?: string[];
  customerSourceOptions?: string[];
}

const toOptions = (list: string[]) =>
  list.map((value) => ({ value, label: value }));

/** Search and filters of the order lists. On a phone, all but the phone search fold away. */
const OrdersFilterBar = ({
  values,
  onChange,
  onClear,
  statusOptions,
  createdFromOptions,
  customerSourceOptions,
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const activeCount = Object.values(values).filter(Boolean).length;
  const foldedCount = activeCount - (values.phoneNumber ? 1 : 0);
  const fold = isOpen ? "" : "max-sm:hidden";

  return (
    <FilterBar
      search={{
        icon: <FiPhone />,
        placeholder: "Phone number",
        inputMode: "numeric",
        value: values.phoneNumber ?? "",
        onSubmit: (value) => onChange("phoneNumber", value),
        className: "min-w-0 max-sm:flex-1 sm:w-40",
      }}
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
        icon={<FiUser />}
        placeholder="Customer name"
        value={values.name ?? ""}
        onSubmit={(value) => onChange("name", value)}
        className={`w-full sm:w-44 ${fold}`}
      />
      <SearchField
        icon={<FiHash />}
        placeholder="Order ID"
        value={values.orderId ?? ""}
        onSubmit={(value) => onChange("orderId", value)}
        className={`w-full sm:w-36 ${fold}`}
      />
      {statusOptions ? (
        <FilterSelect
          value={values.orderStatus ?? ""}
          allLabel="All statuses"
          options={statusOptions}
          onChange={(value) => onChange("orderStatus", value)}
          className={`w-full sm:w-40 ${fold}`}
        />
      ) : null}
      {createdFromOptions ? (
        <FilterSelect
          value={values.createdFrom ?? ""}
          allLabel="All order sources"
          options={toOptions(createdFromOptions)}
          onChange={(value) => onChange("createdFrom", value)}
          className={`w-full sm:w-44 ${fold}`}
        />
      ) : null}
      {customerSourceOptions ? (
        <FilterSelect
          value={values.customerSource ?? ""}
          allLabel="All customer sources"
          options={toOptions(customerSourceOptions)}
          onChange={(value) => onChange("customerSource", value)}
          className={`w-full sm:w-48 ${fold}`}
        />
      ) : null}
    </FilterBar>
  );
};

export default OrdersFilterBar;
