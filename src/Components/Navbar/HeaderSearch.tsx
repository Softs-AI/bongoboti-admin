import { ROUTES } from "@/Routes";
import { FormEvent, useEffect, useRef, useState } from "react";
import { FiChevronDown, FiSearch, FiX } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

export type SearchScope = "products" | "orders";

const PLACEHOLDER: Record<SearchScope, string> = {
  products: "Search by product name",
  orders: "Search by phone number",
};

interface Props {
  defaultScope: SearchScope;
  /** Focus on mount: used by the overlay shown on narrower screens. */
  autoFocus?: boolean;
  onClose?: () => void;
  className?: string;
}

/** One field for the product-name and order-phone searches. */
const HeaderSearch = ({
  defaultScope,
  autoFocus = false,
  onClose,
  className = "",
}: Props) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pickedScope, setPickedScope] = useState<SearchScope>();
  const [text, setText] = useState("");
  const scope = pickedScope ?? defaultScope;

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    navigate(
      scope === "products"
        ? ROUTES.PRODUCTS.FILTER({ name: value })
        : ROUTES.ORDERS.FILTER({ phoneNumber: value }),
    );
    onClose?.();
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose?.();
      }}
      className={`flex h-9 min-w-0 items-center rounded-md border border-gray-300 bg-white transition-colors duration-150 focus-within:border-brand-600 focus-within:ring-1 focus-within:ring-brand-600 ${className}`}
    >
      <div className="relative h-full shrink-0 border-r border-line">
        <select
          value={scope}
          onChange={(event) => {
            setPickedScope(event.target.value as SearchScope);
            inputRef.current?.focus();
          }}
          aria-label="Search in"
          className="h-full cursor-pointer appearance-none rounded-l-md bg-transparent pr-7 pl-3 text-base text-gray-700 outline-none hover:bg-gray-50 focus-visible:bg-gray-100 md:text-sm"
        >
          <option value="products">Products</option>
          <option value="orders">Orders</option>
        </select>
        <FiChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-gray-400"
        />
      </div>
      <input
        ref={inputRef}
        type="text"
        inputMode={scope === "orders" ? "tel" : "search"}
        enterKeyHint="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={PLACEHOLDER[scope]}
        aria-label={PLACEHOLDER[scope]}
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-base text-gray-900 outline-none placeholder:text-gray-500 md:text-sm"
      />
      <button
        type="submit"
        aria-label="Search"
        title="Search"
        className="inline-flex h-full w-9 shrink-0 items-center justify-center text-gray-500 hover:text-brand-600 focus-visible:-outline-offset-2"
      >
        <FiSearch aria-hidden className="size-4" />
      </button>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          title="Close search"
          className="inline-flex h-full w-9 shrink-0 items-center justify-center rounded-r-md border-l border-line text-gray-500 hover:bg-gray-50 hover:text-gray-900 focus-visible:-outline-offset-2"
        >
          <FiX aria-hidden className="size-4" />
        </button>
      ) : null}
    </form>
  );
};

export default HeaderSearch;
