import { Button, IconButton } from "@/Components/ui";
import { DialogTitle } from "@headlessui/react";
import {
  Children,
  cloneElement,
  isValidElement,
  ReactElement,
  ReactNode,
  useContext,
  useId,
} from "react";
import { FiX } from "react-icons/fi";
import { InsideModalContext } from "./Modal/modalContext";
import {
  fieldHelperClass,
  fieldLabelClass,
} from "./formFieldStyles";

/**
 * Shell for the add/edit modals: sticky header, scrolling body and a footer
 * that keeps the save action reachable however tall the form gets.
 */
const AdminFormModal = ({
  title,
  subtitle,
  onClose,
  children,
  footer,
  maxWidth = "max-w-4xl",
}: {
  title: string;
  subtitle?: string;
  /** Kept for existing callers; dialog titles carry no icon. */
  icon?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: string;
}) => {
  // DialogTitle names the dialog, but throws when there is no dialog.
  const Title = useContext(InsideModalContext) ? DialogTitle : "h2";

  return (
    <div
      className={`flex max-h-[92dvh] w-[95vw] ${maxWidth} flex-col overflow-hidden rounded-2xl bg-white text-left`}
    >
      <header className="flex items-start justify-between gap-3 border-b border-line py-3 pr-3 pl-5">
        <div className="min-w-0 py-1">
          <Title className="truncate text-base leading-6 font-semibold text-gray-900">
            {title}
          </Title>
          {subtitle ? (
            <p className="line-clamp-2 text-xs text-gray-500">{subtitle}</p>
          ) : null}
        </div>
        <IconButton label="Close" onClick={onClose}>
          <FiX className="size-4" />
        </IconButton>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-5">
        <div className="flex flex-col gap-5">{children}</div>
      </div>

      {footer ? (
        <footer className="flex items-center justify-end gap-2 border-t border-line px-5 py-3">
          {footer}
        </footer>
      ) : null}
    </div>
  );
};

export default AdminFormModal;

/** Titled group of fields; a hairline separates it from the one above. */
export const FormSection = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  /** Kept for existing callers; section titles carry no icon. */
  icon?: ReactNode;
  children: ReactNode;
}) => (
  <section className="border-t border-line pt-5 first:border-t-0 first:pt-0">
    <header className="mb-4">
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      {subtitle ? (
        <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>
      ) : null}
    </header>
    {children}
  </section>
);

const NATIVE_FIELDS = ["input", "select", "textarea"];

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
}) => {
  const generatedId = useId();
  const items = Children.toArray(children);
  // Tie the label to the first native control so callers don't have to.
  const field = items.find(
    (child): child is ReactElement<{ id?: string }> =>
      isValidElement(child) && NATIVE_FIELDS.includes(child.type as string)
  );
  const fieldId = field?.props.id ?? generatedId;

  return (
    <div className={className}>
      <label
        htmlFor={field ? fieldId : undefined}
        className={fieldLabelClass}
      >
        {label}
        {required ? <span className="text-red-600">*</span> : null}
      </label>
      {items.map((child) =>
        child === field ? cloneElement(field, { id: fieldId }) : child
      )}
      {hint ? <p className={fieldHelperClass}>{hint}</p> : null}
    </div>
  );
};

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
    <Button onClick={onCancel}>Cancel</Button>
    <Button
      variant="primary"
      disabled={disabled}
      loading={isSaving}
      onClick={onSave}
    >
      {isSaving ? "Saving…" : saveLabel}
    </Button>
  </>
);
