import {
  Popover as HeadlessPopover,
  PopoverButton,
  PopoverPanel,
} from "@headlessui/react";
import { Fragment, ReactElement, ReactNode } from "react";
import { popoverSurface } from "./menuItems";

/**
 * Moves focus to the panel, not to its first control: a mouse click would leave
 * a focus ring there. Headless UI leaves focus alone once it is inside.
 */
const focusPanel = (panel: HTMLElement | null) => {
  if (panel && !panel.contains(document.activeElement))
    panel.focus({ preventScroll: true });
};

/** Small panel with free content: a mini form, details, a list. */
export const Popover = ({
  trigger,
  label,
  side = "bottom",
  align = "start",
  gap = 6,
  className = "w-72 p-4",
  children,
}: {
  /** The element that opens the panel; must render a `<button>`. */
  trigger: ReactElement;
  /** Accessible name of the panel. */
  label?: string;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "end";
  gap?: number;
  /** Width and padding of the panel. */
  className?: string;
  children: ReactNode | ((close: () => void) => ReactNode);
}) => (
  <HeadlessPopover as={Fragment}>
    <PopoverButton as={Fragment}>{trigger}</PopoverButton>
    <PopoverPanel
      ref={focusPanel}
      transition
      focus
      aria-label={label}
      anchor={{ to: `${side} ${align}`, gap, padding: 8 }}
      className={`z-[100] max-w-[calc(100vw-1rem)] overscroll-contain text-sm outline-none! text-gray-700 ${popoverSurface} ${className}`}
    >
      {({ close }) => (
        <>{typeof children === "function" ? children(() => close()) : children}</>
      )}
    </PopoverPanel>
  </HeadlessPopover>
);
