import {
  Children,
  cloneElement,
  isValidElement,
  ReactElement,
  ReactNode,
  useId,
} from "react";
import { FiAlertCircle } from "react-icons/fi";
import { ControlSize } from "./controlClass";

export interface FieldProps {
  label?: ReactNode;
  required?: boolean;
  helper?: ReactNode;
  /** Message under the control. A falsy value means the field is valid. */
  error?: string | false;
  /** Right side of the label row, e.g. a counter or a link. */
  labelAside?: ReactNode;
  size?: ControlSize;
  className?: string;
  id?: string;
}

/** What a control needs to be tied to its label and message. */
export interface FieldControlProps {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
  "aria-required"?: true;
}

const NATIVE = ["input", "select", "textarea"];

interface Props extends FieldProps {
  /** `div` for groups of controls, where one label can't point at an input. */
  group?: boolean;
  children: ReactNode | ((control: FieldControlProps) => ReactNode);
}

/** Label, control and message. Every form control in the app sits in one. */
export const Field = ({
  label,
  required,
  helper,
  error,
  labelAside,
  className = "",
  id,
  group = false,
  children,
}: Props) => {
  const generatedId = useId();
  const items = typeof children === "function" ? [] : Children.toArray(children);
  const native = items.find(
    (child): child is ReactElement<{ id?: string }> =>
      isValidElement(child) && NATIVE.includes(child.type as string),
  );
  const controlId = id ?? native?.props.id ?? generatedId;
  const messageId = `${controlId}-message`;
  const labelId = `${controlId}-label`;
  const hasMessage = Boolean(error || helper);
  const control: FieldControlProps = {
    id: controlId,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": hasMessage ? messageId : undefined,
    "aria-required": required || undefined,
  };
  const labelContent = (
    <>
      {label}
      {required ? (
        <span aria-hidden className="ml-0.5 text-red-700">
          *
        </span>
      ) : null}
    </>
  );
  const labelClass = "min-w-0 text-xs font-medium text-gray-700";

  return (
    <div
      className={`min-w-0 ${className}`}
      role={group ? "group" : undefined}
      aria-labelledby={group && label ? labelId : undefined}
      aria-describedby={group && hasMessage ? messageId : undefined}
    >
      {label || labelAside ? (
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          {group ? (
            <span id={labelId} className={labelClass}>
              {labelContent}
            </span>
          ) : (
            <label id={labelId} htmlFor={controlId} className={labelClass}>
              {labelContent}
            </label>
          )}
          {labelAside ? (
            <span className="shrink-0 text-xs text-gray-500 tabular-nums">
              {labelAside}
            </span>
          ) : null}
        </div>
      ) : null}

      {typeof children === "function"
        ? children(control)
        : items.map((child) =>
            child === native ? cloneElement(native, control) : child,
          )}

      {error ? (
        <p
          id={messageId}
          className="mt-1.5 flex items-start gap-1 text-xs text-red-700"
        >
          <FiAlertCircle aria-hidden className="mt-0.5 size-3 shrink-0" />
          <span className="min-w-0">{error}</span>
        </p>
      ) : helper ? (
        <div id={messageId} className="mt-1.5 text-xs text-gray-500">
          {helper}
        </div>
      ) : null}
    </div>
  );
};
