import { useEffect, useState } from "react";
import { BiSearch } from "react-icons/bi";

interface Props {
  previousValue: string;
  handleClick: (value: string) => void;
  placeholder: string;
}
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
    <div className="border-primary flex w-full items-center rounded border">
      <input
        placeholder={placeholder}
        type="text"
        value={value}
        onChange={(e: any) => setValue(e.target.value)}
        className="w-full border-none px-2 py-1 text-sm font-normal outline-none"
        style={{ border: "none" }}
        onKeyDown={(e: any) => {
          if (e.key === "Enter") {
            handleClick(e.target.value);
          }
        }}
      />
      <button
        onClick={() => handleClick(value)}
        className="bg-primary rounded-r p-2 text-white"
      >
        <BiSearch />
      </button>
    </div>
  );
};

export default ReusableFilterInput;
