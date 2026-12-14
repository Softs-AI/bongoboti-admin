import { ReactNode } from "react";
import { FiX } from "react-icons/fi";

/**
 * Shell for the add/edit modals: sticky header, scrolling body and a footer
 * that keeps the save action reachable however tall the form gets.
 */
const AdminFormModal = ({
  title,
  subtitle,
  icon,
  onClose,
  children,
  footer,
  maxWidth = "max-w-4xl",
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: string;
}) => (
  <div
    className={`flex max-h-[92vh] w-[95vw] ${maxWidth} flex-col overflow-hidden rounded-2xl bg-white shadow-2xl`}
  >
    <header className="flex items-start justify-between gap-3 border-b border-gray-100 bg-gray-50/80 px-4 py-3 sm:px-5">
      <div className="flex items-center gap-3">
        {icon ? (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#8a1538]/10 text-[#8a1538]">
            {icon}
          </span>
        ) : null}
        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold text-gray-900 sm:text-base">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-0.5 line-clamp-1 text-[11px] text-gray-500">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-200 hover:text-gray-700"
      >
        <FiX className="size-4" />
      </button>
    </header>

    <div className="flex-1 overflow-y-auto bg-gray-50 p-3 sm:p-4">
      <div className="flex flex-col gap-3">{children}</div>
    </div>

    {footer ? (
      <footer className="flex items-center justify-end gap-2 border-t border-gray-100 bg-white px-4 py-3 sm:px-5">
        {footer}
      </footer>
    ) : null}
  </div>
);

export default AdminFormModal;

/** Card grouping a set of related fields inside the modal body. */
export const FormSection = ({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  children: ReactNode;
}) => (
  <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
    <header className="flex items-start gap-2.5 border-b border-gray-100 px-4 py-2.5">
      {icon ? (
        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-[#8a1538]/10 text-[#8a1538]">
          {icon}
        </span>
      ) : null}
      <div>
        <h3 className="text-xs font-semibold text-gray-900">{title}</h3>
        {subtitle ? (
          <p className="mt-0.5 text-[11px] text-gray-500">{subtitle}</p>
        ) : null}
      </div>
    </header>
    <div className="p-4">{children}</div>
  </section>
);

export const FormField = ({
  label,
  hint,
  required,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) => (
  <div className={className}>
    <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-gray-700">
      {label}
      {required ? <span className="text-rose-500">*</span> : null}
    </label>
    {children}
    {hint ? <p className="mt-1 text-[10px] text-gray-400">{hint}</p> : null}
  </div>
);

/** Cancel + save pair used in the modal footer. */
export const FormActions = ({
  onCancel,
  onSave,
  isSaving,
  saveLabel,
  disabled,
}: {
  onCancel: () => void;
  onSave: () => void;
  isSaving?: boolean;
  saveLabel: string;
  disabled?: boolean;
}) => (
  <>
    <button
      type="button"
      onClick={onCancel}
      className="cursor-pointer rounded-lg border border-gray-200 px-4 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
    >
      Cancel
    </button>
    <button
      type="button"
      disabled={disabled || isSaving}
      onClick={onSave}
      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#8a1538] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
    >
      {isSaving ? (
        <>
          <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          Saving...
        </>
      ) : (
        saveLabel
      )}
    </button>
  </>
);
