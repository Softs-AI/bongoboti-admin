import Swal from "sweetalert2";
import { buttonClass } from "../ui/buttonClass";

// SweetAlert injects unlayered CSS, so these need `!` to win over it.
export const dialogOptions = (danger = false) => ({
  width: 420,
  padding: "1.25rem",
  buttonsStyling: false,
  reverseButtons: true,
  showCancelButton: true,
  cancelButtonText: "Cancel",
  customClass: {
    container: "!bg-gray-900/45",
    popup: "!rounded-2xl !shadow-dialog !font-sans",
    title:
      "!p-0 !text-left !text-base !font-semibold !leading-6 !text-gray-900",
    htmlContainer:
      "!mx-0 !mt-1.5 !mb-0 !p-0 !text-left !text-sm !leading-5 !text-gray-600",
    inputLabel: "!mx-0 !mt-4 !justify-start !text-xs !font-medium",
    input: "!mx-0 !mt-1.5 !h-9 !w-full !rounded-md !text-sm !shadow-none",
    actions: "!mt-5 !w-full !justify-end !gap-2",
    confirmButton: buttonClass(danger ? "danger" : "primary"),
    denyButton: buttonClass("secondary"),
    cancelButton: buttonClass("secondary"),
  },
});

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** For values placed in a dialog's `html`: names, transaction ids, devices. */
export const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);

export const deleteModal = (type: string, handleDelete: () => void) => {
  // Some callers pass a plural ("Products").
  const noun = type.toLowerCase().replace(/([^s])s$/, "$1");

  Swal.fire({
    ...dialogOptions(true),
    title: `Delete this ${noun}?`,
    text: "This can't be undone.",
    confirmButtonText: "Delete",
  }).then((result) => {
    if (result.isConfirmed) {
      handleDelete();
    }
  });
};

export const confirmationModal = (
  title: string,
  text: string,
  handleSubmit: () => void,
) => {
  const isCancel = text.toLowerCase() === "cancel";
  const isDanger = isCancel || /\b(suspend|block|delete)\b/i.test(title);

  Swal.fire({
    ...dialogOptions(isDanger),
    title,
    text: isCancel ? "This can't be undone." : undefined,
    // "Cancel" beside "Cancel order" would be ambiguous.
    cancelButtonText: isCancel ? "Keep order" : "Cancel",
    confirmButtonText: isCancel ? "Cancel order" : "Yes, continue",
  }).then((result) => {
    if (result.isConfirmed) {
      handleSubmit();
    }
  });
};

export const notLoggedInModal = (goToLogin: () => void) => {
  Swal.fire({
    ...dialogOptions(),
    title: "You are not signed in",
    text: "Sign in to continue.",
    confirmButtonText: "Sign in",
  }).then((result) => {
    if (result.isConfirmed) {
      goToLogin();
    }
  });
};

export const minimumQuantityModal = () => {
  Swal.fire({
    ...dialogOptions(),
    showCancelButton: false,
    title: "Minimum quantity is 1",
    confirmButtonText: "OK",
  });
};

export const addedOnCartModal = (
  buyMoreClick: () => void,
  goToCartClick: () => void
) => {
  Swal.fire({
    ...dialogOptions(),
    title: "Product added to cart",
    showDenyButton: true,
    confirmButtonText: "Buy more",
    denyButtonText: "Go to cart",
  }).then((result) => {
    if (result.isConfirmed) {
      buyMoreClick();
    } else if (result.isDenied) {
      goToCartClick();
    }
  });
};
