import { ComponentPropsWithRef } from "react";

/**
 * The input behind `Combobox` and `MultiSelect`. Headless UI clears
 * `aria-describedby`, so the id of the message arrives as `describedBy`.
 */
export const ComboInput = ({
  describedBy,
  ...props
}: ComponentPropsWithRef<"input"> & { describedBy?: string }) => (
  <input {...props} aria-describedby={describedBy} />
);
