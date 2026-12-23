import { CONTROL_HEIGHT, controlClass } from "./controlClass";
import { Field, FieldProps } from "./Field";
import { TextField } from "./TextField";

export interface ColorFieldProps extends FieldProps {
  /** Hex colour, e.g. the accent of a landing page. */
  value: string;
  onChange: (value: string) => void;
  presets?: readonly string[];
  /** Shown in the picker while `value` is empty. */
  fallback?: string;
  disabled?: boolean;
}

/** Picker, hex code and presets, for colours that are part of the content. */
export const ColorField = ({
  value,
  onChange,
  presets = [],
  fallback = "#000000",
  disabled,
  size = "md",
  ...field
}: ColorFieldProps) => {
  const name = typeof field.label === "string" ? field.label : "Colour";
  return (
    <Field {...field} size={size} group>
      <div className="flex items-start gap-2">
        <input
          type="color"
          aria-label={`${name} picker`}
          value={value || fallback}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className={controlClass(
            { size, disabled },
            `w-12! shrink-0 cursor-pointer p-1 ${CONTROL_HEIGHT[size]}`,
          )}
        />
        <TextField
          aria-label={`${name} hex code`}
          className="flex-1"
          size={size}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      {presets.length ? (
        <div className="mt-2 flex flex-wrap gap-1">
          {presets.map((color) => (
            <button
              key={color}
              type="button"
              title={color}
              aria-label={`Use colour ${color}`}
              aria-pressed={value === color}
              disabled={disabled}
              onClick={() => onChange(color)}
              className="group flex size-8 items-center justify-center rounded-full"
            >
              <span
                className="size-6 rounded-full border-2 border-surface ring-1 ring-field group-aria-pressed:ring-2 group-aria-pressed:ring-gray-900"
                style={{ background: color }}
              />
            </button>
          ))}
        </div>
      ) : null}
    </Field>
  );
};
