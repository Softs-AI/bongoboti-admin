import {
  Dialog as HeadlessDialog,
  Description,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { ReactNode, useRef } from "react";
import { Button } from "../Button";

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  /** A question that names the thing: "Delete this brand?" */
  title: ReactNode;
  description?: ReactNode;
  /** Verb and object: "Delete brand". */
  confirmLabel?: string;
  /** `null` leaves one button, for a notice. */
  cancelLabel?: string | null;
  /** A second way forward, between cancel and confirm. */
  alternative?: { label: string; onClick: () => void };
  danger?: boolean;
  loading?: boolean;
  /** Extra content, e.g. a summary or a reason field. */
  children?: ReactNode;
}

/** Asks before something that can't be undone or that costs money. */
export const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  alternative,
  danger = false,
  loading = false,
  children,
}: ConfirmDialogProps) => {
  const cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <HeadlessDialog
      role="alertdialog"
      open={open}
      onClose={() => {
        if (!loading) onClose();
      }}
      // A destructive action never sits under the Enter key by default.
      initialFocus={danger ? cancelRef : undefined}
      className="relative z-[110]"
    >
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-gray-900/45 transition-opacity duration-150 ease-out data-closed:opacity-0"
      />
      <div className="fixed inset-0 overflow-y-auto overscroll-contain">
        <div className="flex min-h-full items-center justify-center p-4">
          <DialogPanel
            transition
            className="w-full max-w-md rounded-2xl bg-surface p-5 text-left shadow-dialog transition duration-150 ease-out data-closed:scale-98 data-closed:opacity-0"
          >
            <DialogTitle className="text-base leading-6 font-semibold break-words text-gray-900">
              {title}
            </DialogTitle>
            {description ? (
              <Description
                as="div"
                className="mt-1.5 text-sm leading-5 text-gray-500"
              >
                {description}
              </Description>
            ) : null}
            {children ? <div className="mt-4">{children}</div> : null}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              {cancelLabel === null ? null : (
                <Button
                  // React 19 passes ref through as a prop.
                  {...{ ref: cancelRef }}
                  disabled={loading}
                  onClick={onClose}
                >
                  {cancelLabel}
                </Button>
              )}
              {alternative ? (
                <Button disabled={loading} onClick={alternative.onClick}>
                  {alternative.label}
                </Button>
              ) : null}
              <Button
                variant={danger ? "danger" : "primary"}
                loading={loading}
                onClick={onConfirm}
              >
                {confirmLabel}
              </Button>
            </div>
          </DialogPanel>
        </div>
      </div>
    </HeadlessDialog>
  );
};
