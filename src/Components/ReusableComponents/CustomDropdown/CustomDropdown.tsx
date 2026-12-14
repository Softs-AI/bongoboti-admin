import { useState, useRef, useEffect } from "react";
import { AiFillCaretDown, AiFillCaretUp } from "react-icons/ai";

interface Option {
  value: string;
  label: string;
}

interface DropdownProps {
  options: Option[];
  selectedValue: string;
  onSelect: (value: string) => void;
  width: string;
  placeholder: string;
}

const Dropdown: React.FC<DropdownProps> = ({
  options,
  selectedValue,
  onSelect,
  width,
  placeholder,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [filteredOptions, setFilteredOptions] = useState<Option[]>();

  const toggleDropdown = () => {
    setIsOpen((prev) => !prev);
  };

  const handleOptionClick = (value: string) => {
    setIsOpen(false);
    onSelect(value);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    setFilteredOptions(options);
  }, [options]);

  const handleFilter = (value: string) => {
    const filtered = options.filter((single: Option) =>
      single.label.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredOptions(filtered);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        className="flex w-[160px] items-center justify-between rounded border-2 border-gray-300 bg-white px-2 py-2 focus:border-blue-500 focus:outline-none focus:ring"
        onClick={toggleDropdown}
      >
        <span className="truncate text-sm font-normal">
          {selectedValue || placeholder}
        </span>
        {isOpen ? (
          <AiFillCaretUp
            className="h-5 w-5 text-gray-500"
            onClick={toggleDropdown}
          />
        ) : (
          <AiFillCaretDown
            className="h-5 w-5 text-gray-500"
            onClick={toggleDropdown}
          />
        )}
      </button>
      {isOpen && (
        <div
          className="absolute z-10 mt-2 max-h-[600px] w-[200px] overflow-y-auto rounded-lg border-2 border-gray-300 bg-white shadow-lg"
          style={{ width, zIndex: 999 }}
        >
          <input
            type="text"
            onChange={(e) => handleFilter(e.target.value)}
            className="w-full rounded border border-black p-2 text-xs font-normal"
            placeholder="Search"
          />
          <button
            type="button"
            className="block w-full px-4 py-2 text-left text-sm font-normal hover:bg-gray-100"
            onClick={() => handleOptionClick("")}
            style={{
              background:
                selectedValue.length && selectedValue === "" ? "#4F378B" : "",
            }}
          >
            All
          </button>
          {filteredOptions?.map((option) => (
            <button
              key={option.value}
              type="button"
              className="block w-full px-4 py-2 text-left text-sm font-normal hover:bg-gray-100"
              onClick={() => handleOptionClick(option.value)}
              style={{
                background:
                  selectedValue.length && selectedValue === option.value
                    ? "#4F378B"
                    : "",
                color:
                  selectedValue.length && selectedValue === option.value
                    ? "white"
                    : "",
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dropdown;
