import { Button } from "../Button";
import { Panel } from "../Page";
import { ErrorState, Skeleton } from "../States";
import { Dialog, DialogProps } from "./Dialog";

export interface FormDialogProps extends Omit<DialogProps, "footer"> {
  /** Verb and object: "Save brand". */
  submitLabel: string;
  onSubmit: () => void;
  saving?: boolean;
  /** The record is being fetched: fields wait behind a skeleton. */
  loading?: boolean;
  /** The record could not be fetched; replaces the fields. */
  loadError?: string | false;
  onRetry?: () => void;
  /** Required input is missing. */
  submitDisabled?: boolean;
}

/** Dialog that adds or edits one record. A stray click never loses the input. */
export const FormDialog = ({
  submitLabel,
  onSubmit,
  saving = false,
  loading = false,
  loadError,
  onRetry,
  submitDisabled = false,
  dismissible = false,
  children,
  ...dialog
}: FormDialogProps) => (
  <Dialog
    canvas
    {...dialog}
    dismissible={dismissible}
    footer={
      <>
        <Button onClick={dialog.onClose}>Cancel</Button>
        <Button
          variant="primary"
          loading={saving}
          disabled={loading || Boolean(loadError) || submitDisabled}
          onClick={onSubmit}
        >
          {submitLabel}
        </Button>
      </>
    }
  >
    {loading ? (
      <FieldsSkeleton />
    ) : loadError ? (
      <Panel>
        <ErrorState message={loadError} onRetry={onRetry} />
      </Panel>
    ) : (
      children
    )}
  </Dialog>
);

const FieldsSkeleton = () => (
  <Panel>
    <div role="status" aria-label="Loading" className="grid gap-5 sm:grid-cols-2">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index}>
          <Skeleton className="mb-2 h-3 w-24" />
          <Skeleton className="h-(--control-md) w-full" />
        </div>
      ))}
    </div>
  </Panel>
);
