import { FilterBar, FilterSelect, SearchField } from "@/Components/ui";
import { Option } from "@/Components/utils/filterOptionData";
import { FiHash, FiPhone, FiUser } from "react-icons/fi";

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
  const activeCount = Object.values(values).filter(Boolean).length;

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
      foldedCount={activeCount - (values.phoneNumber ? 1 : 0)}
      onClear={activeCount ? onClear : undefined}
    >
      <SearchField
        icon={<FiUser />}
        placeholder="Customer name"
        value={values.name ?? ""}
        onSubmit={(value) => onChange("name", value)}
        className="w-full sm:w-44"
      />
      <SearchField
        icon={<FiHash />}
        placeholder="Order ID"
        value={values.orderId ?? ""}
        onSubmit={(value) => onChange("orderId", value)}
        className="w-full sm:w-36"
      />
      {statusOptions ? (
        <FilterSelect
          value={values.orderStatus ?? ""}
          allLabel="All statuses"
          options={statusOptions}
          onChange={(value) => onChange("orderStatus", value)}
          className="w-full sm:w-40"
        />
      ) : null}
      {createdFromOptions ? (
        <FilterSelect
          value={values.createdFrom ?? ""}
          allLabel="All order sources"
          options={toOptions(createdFromOptions)}
          onChange={(value) => onChange("createdFrom", value)}
          className="w-full sm:w-44"
        />
      ) : null}
      {customerSourceOptions ? (
        <FilterSelect
          value={values.customerSource ?? ""}
          allLabel="All customer sources"
          options={toOptions(customerSourceOptions)}
          onChange={(value) => onChange("customerSource", value)}
          className="w-full sm:w-48"
        />
      ) : null}
    </FilterBar>
  );
};

export default OrdersFilterBar;
