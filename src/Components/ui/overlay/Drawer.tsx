import {
  Dialog as HeadlessDialog,
  DialogBackdrop,
  DialogPanel,
} from "@headlessui/react";
import { ReactNode } from "react";
import { OverlayBody } from "./OverlayBody";
import { OverlayHeader } from "./OverlayHeader";

const SIZES = { sm: "sm:max-w-sm", md: "sm:max-w-md", lg: "sm:max-w-2xl" };

/** Side panel for looking at or editing one record without leaving the list. */
export const Drawer = ({
  open,
  onClose,
  title,
  description,
  footer,
  size = "md",
  flush = false,
  canvas = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  size?: keyof typeof SIZES;
  /** Drops the body padding, for lists. */
  flush?: boolean;
  /** Page-coloured body, for `FormSection` cards. */
  canvas?: boolean;
  children: ReactNode;
}) => (
  <HeadlessDialog open={open} onClose={onClose} className="relative z-[99]">
    <DialogBackdrop
      transition
      className="fixed inset-0 bg-gray-900/45 transition-opacity duration-200 ease-out data-closed:opacity-0"
    />
    <div className="fixed inset-0 flex justify-end overflow-hidden">
      <DialogPanel
        transition
        className={`flex h-full w-full flex-col bg-surface text-left shadow-dialog transition-transform duration-200 ease-out data-closed:translate-x-full ${SIZES[size]}`}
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
          <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
            {footer}
          </footer>
        ) : null}
      </DialogPanel>
    </div>
  </HeadlessDialog>
);
