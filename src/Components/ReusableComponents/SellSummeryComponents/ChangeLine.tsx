import { Delta } from "@/Components/ui";

/**
 * Change against the comparison period: percent plus the plain difference.
 * Renders nothing when neither period has a figure, so an empty day stays quiet.
 */
const ChangeLine = ({
  current = 0,
  previous,
  format,
  invert = false,
  suffix,
}: {
  current?: number;
  previous?: number;
  format: (value: number) => string;
  /** Set when a rise is bad news. */
  invert?: boolean;
  suffix?: string;
}) => {
  if (previous === undefined || (!current && !previous)) return null;
  const difference = current - previous;

  return (
    <p className="text-xs text-gray-500 tabular-nums">
      {difference === 0 ? (
        "No change"
      ) : (
        <>
          {previous ? (
            <>
              <Delta
                value={(difference / Math.abs(previous)) * 100}
                invert={invert}
              />{" "}
            </>
          ) : null}
          {difference > 0 ? "+" : "−"}
          {format(Math.abs(difference))}
        </>
      )}
      {suffix ? ` ${suffix}` : ""}
    </p>
  );
};

export default ChangeLine;
