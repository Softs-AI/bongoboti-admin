import { useEffect, useState } from "react";
import type { ConfirmOptions } from "./confirm";
import { ConfirmDialog } from "./ConfirmDialog";

/** One question asked through `confirmDialog`. */
export const PendingConfirm = ({
  options,
  onAnswer,
}: {
  options: ConfirmOptions;
  onAnswer: (confirmed: boolean) => void;
}) => {
  // Opens after mount and stays mounted while closing, so focus returns to the trigger.
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(true), []);
  const answer = (confirmed: boolean) => {
    setOpen(false);
    onAnswer(confirmed);
  };
  return (
    <ConfirmDialog
      {...options}
      alternative={
        options.alternative && {
          label: options.alternative.label,
          onClick: () => {
            answer(false);
            options.alternative?.onClick();
          },
        }
      }
      open={open}
      onClose={() => answer(false)}
      onConfirm={() => answer(true)}
    />
  );
};
