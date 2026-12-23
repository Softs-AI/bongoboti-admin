import { useState } from "react";

interface DialogState<T> {
  open: boolean;
  /** Changes on every opening, so a form keyed by it starts fresh. */
  key: number;
  type: "new" | "edit";
  record?: T;
}

/** State behind the add/edit dialog of a list page. */
export const useRecordDialog = <T>() => {
  const [state, setState] = useState<DialogState<T>>({
    open: false,
    key: 0,
    type: "new",
  });
  return {
    ...state,
    /** False until the first opening; the form has nothing to draw before it. */
    wasOpened: state.key > 0,
    openNew: () =>
      setState(({ key }) => ({ open: true, key: key + 1, type: "new" })),
    openEdit: (record: T) =>
      setState(({ key }) => ({
        open: true,
        key: key + 1,
        type: "edit",
        record,
      })),
    // Keeps the record while the dialog fades out.
    close: () => setState((current) => ({ ...current, open: false })),
  };
};

/** What every add/edit dialog of a list page takes. */
export interface RecordDialogProps<T> {
  open: boolean;
  onClose: () => void;
  /** Runs after a save, before the dialog closes. */
  onSaved: () => void;
  type: "new" | "edit";
  record?: T;
}
