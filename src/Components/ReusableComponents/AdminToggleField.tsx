import { ReactNode } from "react";
import Switch from "react-switch";

const BRAND = "#8a1538";

interface Props {
  label: string;
  description?: string;
  icon?: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

/** Card-style boolean control shared by the product status form and modal. */
const AdminToggleField = ({
  label,
  description,
  icon,
  checked,
  onChange,
  disabled,
}: Props) => (
  <div
    role="button"
    tabIndex={disabled ? -1 : 0}
    onClick={() => !disabled && onChange(!checked)}
    onKeyDown={(event) => {
      if (disabled) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onChange(!checked);
      }
    }}
    className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-left shadow-sm transition focus:ring-2 focus:ring-[#8a1538]/30 focus:outline-none ${
      disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
    } ${
      checked
        ? "border-[#8a1538]/40 bg-[#8a1538]/[0.06]"
        : "border-gray-200 bg-white hover:border-gray-300"
    }`}
  >
    <div className="flex min-w-0 items-center gap-2.5">
      {icon ? (
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-sm transition ${
            checked ? "bg-[#8a1538] text-white" : "bg-gray-100 text-gray-400"
          }`}
        >
          {icon}
        </span>
      ) : null}
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-gray-800">{label}</p>
        {description ? (
          <p className="truncate text-[11px] text-gray-500">{description}</p>
        ) : null}
      </div>
    </div>

    <span className="shrink-0" onClick={(event) => event.stopPropagation()}>
      <Switch
        onChange={onChange}
        checked={checked}
        disabled={disabled}
        onColor={BRAND}
        onHandleColor="#ffffff"
        offColor="#e5e7eb"
        offHandleColor="#ffffff"
        handleDiameter={16}
        height={20}
        width={40}
        uncheckedIcon={false}
        checkedIcon={false}
        activeBoxShadow={`0 0 2px 3px ${BRAND}40`}
      />
    </span>
  </div>
);

export default AdminToggleField;
