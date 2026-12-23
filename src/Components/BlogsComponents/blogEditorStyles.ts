import { getFieldClass } from "../ReusableComponents/formFieldStyles";

export const inputClass = getFieldClass(false, "px-3 [textarea&]:py-2");

/** Input with a fixed URL prefix: the frame carries the border and focus ring. */
export const prefixFieldClass =
  "flex h-9 items-stretch overflow-hidden rounded-md border border-gray-300 bg-white transition-colors duration-150 hover:border-gray-400 focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-600/15";
