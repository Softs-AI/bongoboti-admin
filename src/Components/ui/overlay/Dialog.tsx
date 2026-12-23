import {
  Description,
  Dialog as HeadlessDialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { ReactNode, RefObject } from "react";
import { FiX } from "react-icons/fi";
import { IconButton } from "../Button";

export type DialogSize = "sm" | "md" | "lg" | "xl";

const SIZES: Record<DialogSize, string> = {
  sm: "sm:max-w-md",
  md: "sm:max-w-xl",
  lg: "sm:max-w-3xl",
  xl: "sm:max-w-5xl",
};

const EDITOR_POPUP = ".jodit-popup, .jodit-dialog";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  /** Actions, primary last. Stays in view while the body scrolls. */
  footer?: ReactNode;
  size?: DialogSize;
  /**
   * Escape and an outside click close it. Turn off when it holds unsaved input:
   * Escape and the close button still work, a stray click doesn't.
   */
  dismissible?: boolean;
  initialFocus?: RefObject<HTMLElement | null>;
  /** Drops the body padding, for tables and lists. */
  flush?: boolean;
  className?: string;
  children?: ReactNode;
}

export const Dialog = ({
  open,
  onClose,
  title,
  description,
  footer,
  size = "md",
  dismissible = true,
  initialFocus,
  flush = false,
  className = "",
  children,
}: DialogProps) => (
  <HeadlessDialog
    open={open}
    onClose={(value) => {
      // Escape in a pop-up of the text editor closes that pop-up, not the form.
      const target = window.event?.target;
      if (
        document.querySelector(EDITOR_POPUP) ||
        (target instanceof Element && target.closest(EDITOR_POPUP))
      )
        return value;
      // Headless UI reports Escape and outside clicks the same way.
      if (dismissible || window.event?.type === "keydown") onClose();
      return value;
    }}
    initialFocus={initialFocus}
    className="relative z-[99]"
  >
    <DialogBackdrop
      transition
      className="fixed inset-0 bg-gray-900/45 transition-opacity duration-150 ease-out data-closed:opacity-0"
    />
    <div className="fixed inset-0 flex items-end justify-center sm:items-center sm:p-6">
      <DialogPanel
        transition
        className={`flex max-h-[calc(100dvh-1.5rem)] w-full flex-col overflow-hidden rounded-t-2xl bg-surface text-left shadow-dialog transition duration-150 ease-out data-closed:opacity-0 max-sm:data-closed:translate-y-4 sm:max-h-[min(100%,56rem)] sm:rounded-2xl sm:data-closed:scale-98 ${SIZES[size]} ${className}`}
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-line py-3.5 pr-3 pl-5">
          <div className="min-w-0 py-1">
            <DialogTitle className="text-base leading-6 font-semibold break-words text-gray-900">
              {title}
            </DialogTitle>
            {description ? (
              <Description className="mt-0.5 text-ui text-gray-500">
                {description}
              </Description>
            ) : null}
          </div>
          <IconButton label="Close" onClick={onClose}>
            <FiX aria-hidden className="size-4" />
          </IconButton>
        </header>
        <div
          className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${
            flush ? "" : "p-5"
          }`}
        >
          {children}
        </div>
        {footer ? (
          <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
            {footer}
          </footer>
        ) : null}
      </DialogPanel>
    </div>
  </HeadlessDialog>
);
