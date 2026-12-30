import {
  Dialog as HeadlessDialog,
  DialogBackdrop,
  DialogPanel,
} from "@headlessui/react";
import { ReactNode, RefObject } from "react";
import { OverlayBody } from "./OverlayBody";
import { OverlayHeader } from "./OverlayHeader";

export type DialogSize = "sm" | "md" | "lg" | "xl";

const SIZES: Record<DialogSize, string> = {
  sm: "sm:max-w-lg",
  md: "sm:max-w-2xl",
  lg: "sm:max-w-4xl",
  xl: "sm:max-w-6xl",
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
  /** Page-coloured body, for `FormSection` cards. */
  canvas?: boolean;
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
  canvas = false,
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
        <OverlayHeader
          title={title}
          description={description}
          onClose={onClose}
        />
        <OverlayBody flush={flush} canvas={canvas}>
          {children}
        </OverlayBody>
        {footer ? (
          <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-3.5 max-sm:[&>button]:grow pb-[max(0.875rem,env(safe-area-inset-bottom))]">
            {footer}
          </footer>
        ) : null}
      </DialogPanel>
    </div>
  </HeadlessDialog>
);
