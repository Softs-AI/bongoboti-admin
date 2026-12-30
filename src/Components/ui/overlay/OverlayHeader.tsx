import { Description, DialogTitle } from "@headlessui/react";
import { ReactNode } from "react";
import { FiX } from "react-icons/fi";
import { IconButton } from "../Button";
import { Motif } from "../Motif";
import { PageIcon } from "../Page";

/** Heading band of a dialog or drawer: the page's own heading, one size down. */
export const OverlayHeader = ({
  title,
  description,
  onClose,
}: {
  title: ReactNode;
  description?: ReactNode;
  onClose: () => void;
}) => (
  <header className="relative flex shrink-0 items-center justify-between gap-3 border-b border-line py-3.5 pr-3 pl-5">
    <div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 sm:block overflow-hidden mask-l-from-10%"
    >
      <Motif size={44} className="text-brand-600/10" />
    </div>
    <div className="relative flex min-w-0 items-center gap-3.5">
      <span className="hidden sm:contents">
        <PageIcon />
      </span>
      <div className="min-w-0">
        <DialogTitle className="text-base leading-6 font-semibold break-words text-gray-900">
          {title}
        </DialogTitle>
        {description ? (
          <Description className="text-ui break-words text-gray-500">
            {description}
          </Description>
        ) : null}
      </div>
    </div>
    <IconButton
      label="Close"
      onClick={onClose}
      className="relative self-start bg-surface"
    >
      <FiX aria-hidden className="size-4" />
    </IconButton>
  </header>
);
