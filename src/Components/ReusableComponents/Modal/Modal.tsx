import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import React, { FC } from "react";
import { InsideModalContext } from "./modalContext";

type Props = {
  showModal: boolean;
  setShowModal: React.Dispatch<React.SetStateAction<boolean>>;
  children: React.ReactNode;
  /**
   * Lets Escape and an outside click close the dialog. Off by default: most
   * dialogs hold form input that would be lost.
   */
  dismissible?: boolean;
  /** Accessible name when the content has no `AdminFormModal` title. */
  label?: string;
};

const Modal: FC<Props> = ({
  children,
  showModal,
  setShowModal,
  dismissible = false,
  label,
}) => (
  <Dialog
    open={showModal}
    onClose={() => {
      if (dismissible) setShowModal(false);
    }}
    aria-label={label}
    className="relative z-[99]"
  >
    <DialogBackdrop
      transition
      className="fixed inset-0 bg-gray-900/45 transition-opacity duration-150 ease-out data-[closed]:opacity-0"
    />
    <div className="fixed inset-0 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-3 sm:p-4">
        <DialogPanel
          transition
          className="max-w-full rounded-2xl shadow-dialog transition duration-150 ease-out data-[closed]:scale-[0.98] data-[closed]:opacity-0"
        >
          <InsideModalContext.Provider value={true}>
            {children}
          </InsideModalContext.Provider>
        </DialogPanel>
      </div>
    </div>
  </Dialog>
);

export default Modal;
