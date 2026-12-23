import { KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { FiCheck, FiChevronDown } from "react-icons/fi";

interface Option {
  value: string;
  label: string;
}

interface DropdownProps {
  options: Option[];
  selectedValue: string;
  onSelect: (value: string) => void;
  /** CSS width of the open list, e.g. "200px". */
  width: string;
  placeholder: string;
}

const ALL_OPTION: Option = { value: "", label: "All" };

/** Filter select with a search box, for lists too long for a native select. */
const Dropdown: React.FC<DropdownProps> = ({
  options,
  selectedValue,
  onSelect,
  width,
  placeholder,
}) => {
  const listId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const search = query.trim().toLowerCase();
  const items = [
    ALL_OPTION,
    ...(options ?? []).filter((option) =>
      option.label?.toLowerCase().includes(search)
    ),
  ];
  const selectedLabel =
    options?.find((option) => option.value === selectedValue)?.label ??
    selectedValue;

  const open = () => {
    setQuery("");
    const index = (options ?? []).findIndex(
      (option) => option.value === selectedValue
    );
    setActiveIndex(selectedValue ? index + 1 : 0);
    setIsOpen(true);
  };

  const select = (value: string) => {
    setIsOpen(false);
    triggerRef.current?.focus();
    onSelect(value);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    listRef.current?.children[activeIndex]?.scrollIntoView({
      block: "nearest",
    });
  }, [isOpen, activeIndex]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, items.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (items[activeIndex]) select(items[activeIndex].value);
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === "Tab") {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={
          selectedValue ? `${placeholder}: ${selectedLabel}` : placeholder
        }
        className={`flex h-8 ${width === "100%" ? "w-full" : "w-[160px]"} items-center justify-between gap-2 rounded-md border px-2.5 text-sm transition-colors ${
          selectedValue
            ? "border-brand-300 bg-brand-50 text-brand-700"
            : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
        }`}
        onClick={() => (isOpen ? setIsOpen(false) : open())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !isOpen) {
            event.preventDefault();
            open();
          }
        }}
      >
        <span className="truncate">
          {selectedValue ? selectedLabel : placeholder}
        </span>
        <FiChevronDown aria-hidden className="size-4 shrink-0 text-gray-400" />
      </button>

      {isOpen ? (
        <div
          className="absolute z-50 mt-1 flex max-h-80 min-w-[200px] flex-col rounded-lg bg-white shadow-popover"
          style={{ width }}
        >
          <div className="border-b border-line p-1.5">
            <input
              autoFocus
              type="text"
              role="combobox"
              aria-expanded
              aria-controls={listId}
              aria-activedescendant={`${listId}-${activeIndex}`}
              aria-label={`Search ${placeholder}`}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(event.target.value.trim() ? 1 : 0);
              }}
              onKeyDown={handleKeyDown}
              className="h-8 w-full rounded-md px-2 text-sm text-gray-900 outline-none placeholder:text-gray-400"
              placeholder="Search"
            />
          </div>
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={placeholder}
            className="m-0 min-h-0 flex-1 list-none overflow-y-auto p-1"
          >
            {items.map((option, index) => {
              const selected = option.value === (selectedValue ?? "");
              return (
                <li
                  key={option.value || "all"}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={selected}
                  onMouseMove={() => setActiveIndex(index)}
                  onClick={() => select(option.value)}
                  className={`m-0 flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm text-gray-700 ${
                    index === activeIndex ? "bg-gray-100 text-gray-900" : ""
                  } ${selected ? "font-medium" : ""}`}
                >
                  <span className="min-w-0 break-words">{option.label}</span>
                  {selected ? (
                    <FiCheck
                      aria-hidden
                      className="size-3.5 shrink-0 text-brand-600"
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
          {items.length === 1 && search ? (
            <p className="px-3 pb-3 text-xs text-gray-500">No matches</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default Dropdown;
