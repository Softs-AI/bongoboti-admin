import { ComponentPropsWithRef, useLayoutEffect, useRef } from "react";
import { controlClass } from "./controlClass";
import { Field, FieldProps } from "./Field";

export interface TextAreaFieldProps
  extends Omit<
      ComponentPropsWithRef<"textarea">,
      "className" | "id" | "required" | "ref"
    >,
    FieldProps {
  /** Grows with the text instead of scrolling. */
  autoGrow?: boolean;
}

export const TextAreaField = ({
  label,
  required,
  helper,
  error,
  labelAside,
  size = "md",
  className,
  id,
  autoGrow = false,
  rows = 4,
  disabled,
  readOnly,
  ...textarea
}: TextAreaFieldProps) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  const { value, maxLength } = textarea;

  useLayoutEffect(() => {
    const element = ref.current;
    if (!autoGrow || !element) return;
    element.style.height = "auto";
    // Adds the borders, which scrollHeight leaves out.
    element.style.height = `${element.scrollHeight + 2}px`;
  }, [autoGrow, value]);

  return (
    <Field
      label={label}
      required={required}
      helper={helper}
      error={error}
      labelAside={
        labelAside ??
        (maxLength !== undefined && value !== undefined
          ? `${String(value).length}/${maxLength}`
          : undefined)
      }
      className={className}
      id={id}
    >
      {(control) => (
        <textarea
          {...control}
          {...textarea}
          ref={ref}
          rows={rows}
          disabled={disabled}
          readOnly={readOnly}
          className={controlClass(
            { size, invalid: Boolean(error), disabled, readOnly },
            `block min-h-(--control-md) px-3 py-2 leading-5 placeholder:text-gray-500 ${
              autoGrow ? "resize-none overflow-hidden" : "resize-y"
            }`,
          )}
        />
      )}
    </Field>
  );
};
