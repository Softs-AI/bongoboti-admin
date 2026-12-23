import {
  Description,
  Dialog as HeadlessDialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { ReactNode } from "react";
import { FiX } from "react-icons/fi";
import { IconButton } from "../Button";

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
