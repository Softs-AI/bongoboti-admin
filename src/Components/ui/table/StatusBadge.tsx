import { Badge, Tone } from "../Badge";
import { EmptyCell } from "./Cells";
import { statusTone } from "./statusTone";

/** A record's state in one colour language across every list. */
export const StatusBadge = ({
  status,
  label,
  tone,
  className,
}: {
  status?: string | null;
  /** Text to show when it differs from the stored status. */
  label?: string;
  /** Overrides the tone, for states that mean something else on one page. */
  tone?: Tone;
  className?: string;
}) => {
  if (!status) return <EmptyCell />;
  const text = label ?? status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <Badge dot tone={tone ?? statusTone(status)} className={className}>
      {text}
    </Badge>
  );
};
