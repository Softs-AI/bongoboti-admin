import { createRoot, Root } from "react-dom/client";
import type { ConfirmDialogProps } from "./ConfirmDialog";
import { PendingConfirm } from "./PendingConfirm";

export type ConfirmOptions = Pick<
  ConfirmDialogProps,
  | "title"
  | "description"
  | "confirmLabel"
  | "cancelLabel"
  | "alternative"
  | "danger"
  | "children"
>;

let root: Root | undefined;
let requestId = 0;

/**
 * `ConfirmDialog` as a promise, for handlers that have no state of their own.
 * Resolves to false for cancel, Escape and the alternative.
 */
export const confirmDialog = (options: ConfirmOptions) =>
  new Promise<boolean>((resolve) => {
    if (!root) {
      const host = document.createElement("div");
      document.body.append(host);
      root = createRoot(host);
    }
    requestId += 1;
    root.render(
      <PendingConfirm key={requestId} options={options} onAnswer={resolve} />,
    );
  });
