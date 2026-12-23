import { confirmDialog } from "../ui/overlay/confirm";

export const deleteModal = async (type: string, handleDelete: () => void) => {
  // Some callers pass a plural ("Products").
  const noun = type.toLowerCase().replace(/([^s])s$/, "$1");
  const confirmed = await confirmDialog({
    title: `Delete this ${noun}?`,
    description: "This can't be undone.",
    confirmLabel: `Delete ${noun}`,
    danger: true,
  });
  if (confirmed) handleDelete();
};

export const confirmationModal = async (
  title: string,
  text: string,
  handleSubmit: () => void,
) => {
  const isCancel = text.toLowerCase() === "cancel";
  const confirmed = await confirmDialog({
    title,
    description: isCancel ? "This can't be undone." : undefined,
    // "Cancel" beside "Cancel order" would be ambiguous.
    cancelLabel: isCancel ? "Keep order" : "Cancel",
    confirmLabel: isCancel ? "Cancel order" : "Yes, continue",
    danger: isCancel || /\b(suspend|block|delete)\b/i.test(title),
  });
  if (confirmed) handleSubmit();
};
