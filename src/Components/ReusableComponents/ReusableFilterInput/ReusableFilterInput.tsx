import { useEffect, useState } from "react";
import { FiSearch } from "react-icons/fi";

interface Props {
  previousValue: string;
  handleClick: (value: string) => void;
  placeholder: string;
}

/** Search box that applies on Enter or on the search button. */
const ReusableFilterInput = ({
  previousValue,
  handleClick,
  placeholder,
}: Props) => {
  const [value, setValue] = useState<string>("");

  useEffect(() => {
    setValue(previousValue);
  }, [previousValue]);

  return (
    <div className="flex h-8 w-full min-w-0 items-center rounded-md border border-gray-300 bg-white transition-colors focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-600/15 hover:border-gray-400">
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        type="text"
        value={value ?? ""}
        onChange={(e) => setValue(e.target.value)}
        className="h-full w-full min-w-0 rounded-md bg-transparent pl-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-500"
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            handleClick(e.currentTarget.value);
          }
        }}
      />
      <button
        type="button"
        aria-label={`Search: ${placeholder}`}
        onClick={() => handleClick(value)}
        className="flex h-full w-8 shrink-0 items-center justify-center rounded-md text-gray-500 transition-colors hover:text-gray-900"
      >
        <FiSearch aria-hidden className="size-4" />
      </button>
    </div>
  );
};

export default ReusableFilterInput;
