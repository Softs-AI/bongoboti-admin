import { ROUTES } from "@/Routes";
import { FormEvent, RefObject, useEffect, useRef, useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

export type SearchScope = "products" | "orders";

const PLACEHOLDER: Record<SearchScope, string> = {
  products: "Product name",
  orders: "Phone number",
};

const SCOPES: { value: SearchScope; label: string }[] = [
  { value: "products", label: "Products" },
  { value: "orders", label: "Orders" },
];

const SHORTCUT = /mac/i.test(navigator.userAgent) ? "⌘ K" : "Ctrl K";

interface Props {
  defaultScope: SearchScope;
  /** Focus on mount: used by the overlay shown on narrower screens. */
  autoFocus?: boolean;
  onClose?: () => void;
  /** Lets the header focus this field from the keyboard shortcut. */
  fieldRef?: RefObject<HTMLInputElement | null>;
  className?: string;
}

/** One field for the product-name and order-phone searches. */
const HeaderSearch = ({
  defaultScope,
  autoFocus = false,
  onClose,
  fieldRef,
  className = "",
}: Props) => {
  const navigate = useNavigate();
  const ownRef = useRef<HTMLInputElement>(null);
  const inputRef = fieldRef ?? ownRef;
  const [pickedScope, setPickedScope] = useState<SearchScope>();
  const [text, setText] = useState("");
  const scope = pickedScope ?? defaultScope;

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus, inputRef]);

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
      className={`flex h-10 xl:h-11 min-w-0 items-center rounded-lg bg-brand-900/35 text-white ring-1 ring-white/12 transition-colors duration-150 ring-inset focus-within:bg-brand-900/55 focus-within:ring-white/50 hover:ring-white/25 ${className}`}
    >
      <button
        type="submit"
        aria-label="Search"
        title="Search"
        className="inline-flex h-full w-10 shrink-0 items-center justify-center rounded-l-lg text-white/70 hover:text-white focus-visible:-outline-offset-2"
      >
        <FiSearch aria-hidden className="size-4" />
      </button>
      <input
        ref={inputRef}
        type="text"
        inputMode={scope === "orders" ? "tel" : "search"}
        enterKeyHint="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={PLACEHOLDER[scope]}
        aria-label={`Search by ${PLACEHOLDER[scope].toLowerCase()}`}
        className="h-full min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-white/65 md:text-ui"
      />
      {fieldRef && !text ? (
        <kbd
          aria-hidden
          className="mx-2 hidden shrink-0 font-sans text-xs text-white/55 2xl:block"
        >
          {SHORTCUT}
        </kbd>
      ) : null}
      <div
        role="group"
        aria-label="Search in"
        className="mr-1 flex h-8 shrink-0 items-center rounded-md bg-white/8 p-0.5"
      >
        {SCOPES.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={scope === option.value}
            onClick={() => {
              setPickedScope(option.value);
              inputRef.current?.focus();
            }}
            className={`h-7 rounded-sm px-2.5 text-xs font-medium transition-colors duration-150 ${
              scope === option.value
                ? "bg-white text-brand-700"
                : "text-white/75 hover:text-white"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          title="Close search"
          className="inline-flex h-full w-9 shrink-0 items-center justify-center rounded-r-lg border-l border-white/15 text-white/80 hover:bg-white/10 hover:text-white focus-visible:-outline-offset-2"
        >
          <FiX aria-hidden className="size-4" />
        </button>
      ) : null}
    </form>
  );
};

export default HeaderSearch;
