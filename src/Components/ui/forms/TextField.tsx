import { ComponentPropsWithRef, ReactNode, useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import {
  BARE_INPUT,
  CONTROL_HEIGHT,
  CONTROL_PADDING,
  controlClass,
  INNER_BUTTON,
} from "./controlClass";
import { Field, FieldProps } from "./Field";

export interface TextFieldProps
  extends Omit<
      ComponentPropsWithRef<"input">,
      "size" | "className" | "id" | "required"
    >,
    FieldProps {
  /** Icon or unit before the text, e.g. "https://". */
  leading?: ReactNode;
  /** Icon, unit or small button after the text. */
  trailing?: ReactNode;
  /** Extra classes for the `<input>` itself, e.g. `text-right`. */
  inputClassName?: string;
}

const adornment =
  "flex shrink-0 items-center text-gray-500 select-none [&>svg]:size-4";

export const TextField = ({
  label,
  required,
  helper,
  error,
  labelAside,
  size = "md",
  className,
  id,
  leading,
  trailing,
  inputClassName = "",
  type = "text",
  disabled,
  readOnly,
  ...input
}: TextFieldProps) => (
  <Field
    label={label}
    required={required}
    helper={helper}
    error={error}
    labelAside={labelAside}
    className={className}
    id={id}
  >
    {(control) => (
      <div
        className={controlClass(
          { size, invalid: Boolean(error), disabled, readOnly },
          `flex items-center gap-2 overflow-hidden ${CONTROL_HEIGHT[size]} ${CONTROL_PADDING[size]}`,
        )}
      >
        {leading ? <span className={adornment}>{leading}</span> : null}
        <input
          {...control}
          {...input}
          type={type}
          disabled={disabled}
          readOnly={readOnly}
          className={`h-full ${BARE_INPUT} ${inputClassName}`}
        />
        {trailing ? <span className={adornment}>{trailing}</span> : null}
      </div>
    )}
  </Field>
);

export const PasswordField = (
  props: Omit<TextFieldProps, "type" | "trailing">,
) => {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      autoComplete="current-password"
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          disabled={props.disabled}
          onClick={() => setVisible((shown) => !shown)}
          className={`-mr-1.5 ${INNER_BUTTON}`}
        >
          {visible ? <FiEyeOff aria-hidden /> : <FiEye aria-hidden />}
        </button>
      }
    />
  );
};

export type NumberFieldProps = Omit<TextFieldProps, "type">;

/** Native number input without spinner arrows or accidental wheel changes. */
export const NumberField = ({
  inputClassName = "",
  onWheel,
  inputMode = "decimal",
  ...props
}: NumberFieldProps) => (
  <TextField
    {...props}
    type="number"
    inputMode={inputMode}
    onWheel={(event) => {
      // A focused number input would change its value while the page scrolls.
      event.currentTarget.blur();
      onWheel?.(event);
    }}
    inputClassName={`tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${inputClassName}`}
  />
);

export const CurrencyField = (props: NumberFieldProps) => (
  <NumberField trailing="৳" {...props} />
);

export const PercentField = (props: NumberFieldProps) => (
  <NumberField trailing="%" {...props} />
);
