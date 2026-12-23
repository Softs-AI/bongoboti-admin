import { Button, FormBand, Motif, TextAreaField } from "@/Components/ui";
import { FiZap } from "react-icons/fi";

/** Closes a `FormSection` with a button that lets AI write the rest of the form. */
const AiWriterBand = ({
  title,
  description,
  notes,
  onNotesChange,
  placeholder,
  action,
  onRun,
  running,
  disabled,
}: {
  title: string;
  description: string;
  notes: string;
  onNotesChange: (notes: string) => void;
  placeholder: string;
  /** Button label. */
  action: string;
  onRun: () => void;
  running: boolean;
  disabled: boolean;
}) => (
  <FormBand className="bg-brand-50">
    <div
      aria-hidden
      className="absolute inset-y-0 right-0 w-1/2 mask-l-from-10%"
    >
      <Motif size={44} className="text-brand-600/8" />
    </div>
    <div className="relative p-5">
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      <p className="mt-0.5 max-w-[70ch] text-xs text-gray-600">
        {description}
      </p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
        <TextAreaField
          className="min-w-0 flex-1"
          aria-label="Notes for the AI"
          rows={2}
          value={notes}
          onChange={(event) => onNotesChange(event.target.value)}
          disabled={running}
          placeholder={placeholder}
        />
        <Button
          className="disabled:text-gray-400 disabled:opacity-100"
          icon={<FiZap aria-hidden />}
          onClick={onRun}
          loading={running}
          disabled={disabled}
        >
          {action}
        </Button>
      </div>
    </div>
  </FormBand>
);

export default AiWriterBand;
