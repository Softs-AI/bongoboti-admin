import { ReactNode } from "react";
import Switch from "react-switch";

// react-switch interpolates colours, so it needs a hex value (brand-600).
const BRAND = "#8a1538";

interface Props {
  label: string;
  description?: string;
  /** Kept for existing callers; the label carries the meaning. */
  icon?: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

/** Switch with its label; the whole row toggles it. */
const AdminToggleField = ({
  label,
  description,
  checked,
  onChange,
  disabled,
}: Props) => (
  <label
    className={`flex items-start gap-3 py-1.5 ${
      disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
    }`}
  >
    <Switch
      onChange={onChange}
      checked={checked}
      disabled={disabled}
      onColor={BRAND}
      onHandleColor="#ffffff"
      offColor="#d1d5db"
      offHandleColor="#ffffff"
      handleDiameter={14}
      height={18}
      width={32}
      uncheckedIcon={false}
      checkedIcon={false}
      activeBoxShadow={`0 0 0 3px ${BRAND}40`}
      className="mt-px shrink-0"
    />
    <span className="min-w-0">
      <span className="block text-sm font-medium text-gray-900">{label}</span>
      {description ? (
        <span className="mt-0.5 block text-xs text-gray-500">
          {description}
        </span>
      ) : null}
    </span>
  </label>
);

export default AdminToggleField;
