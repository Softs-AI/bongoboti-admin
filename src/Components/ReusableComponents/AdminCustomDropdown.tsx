import { Option } from "@/Components/utils/filterOptionData";
import { FiAlertCircle, FiChevronDown } from "react-icons/fi";
import {
  fieldErrorClass,
  fieldHelperClass,
  fieldLabelClass,
  fieldWrapperClass,
  getFieldClass,
} from "./formFieldStyles";

interface Props {
  label?: string;
  name: string;
  handleChange: (e: any) => void;
  handleBlur: (e: any) => void;
  value?: string;
  options?: Option[];
  placeHolder?: string;
  isRequired?: boolean;
  isTouched?: boolean;
  error?: string;
  /** Small hint rendered under the field. */
  helperText?: string;
  disabled?: boolean;
}

const AdminCustomDropdown = ({
  label,
  name,
  handleChange,
  handleBlur,
  value,
  options,
  placeHolder,
  isRequired,
  isTouched,
  error,
  helperText,
  disabled,
}: Props) => {
  const showError = Boolean(isTouched && error);

  return (
    <div className={fieldWrapperClass}>
      {label ? (
        <label htmlFor={name} className={fieldLabelClass}>
          {label}
          {isRequired ? <span className="text-rose-500">*</span> : null}
        </label>
      ) : null}

      <div className="relative">
        <select
          id={name}
          className={getFieldClass(
            showError,
            `cursor-pointer appearance-none py-2 pr-9 pl-3 ${
              value ? "" : "text-gray-400"
            }`
          )}
          name={name}
          onChange={handleChange}
          onBlur={handleBlur}
          value={value}
          disabled={disabled}
        >
          <option value="" disabled label={placeHolder} />
          {options?.map((option: Option) => (
            <option
              key={option.value}
              value={option.value}
              label={option.label}
              className="text-gray-800"
            />
          ))}
        </select>

        <FiChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-gray-400" />
      </div>

      {showError ? (
        <p className={fieldErrorClass}>
          <FiAlertCircle className="mt-px shrink-0" />
          {error}
        </p>
      ) : helperText ? (
        <p className={fieldHelperClass}>{helperText}</p>
      ) : null}
    </div>
  );
};

export default AdminCustomDropdown;
