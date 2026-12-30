import { Badge, formatNumber, Popover } from "@/Components/ui";
import { CustomerConduct } from "@/Types/messengerTypes";
import { KINDS, ratingOf } from "./conductWords";

/** The customer's behaviour in percent, and on a click what it comes from. */
export const ConductButton = ({ conduct }: { conduct?: CustomerConduct }) => {
  const rating = conduct ? ratingOf(conduct.rating) : undefined;
  const words = conduct && rating ? `Behaviour ${conduct.rating}%, ${rating.label.toLowerCase()}` : "Behaviour not rated yet";
  return (
    <Popover
      label="Customer behaviour"
      trigger={
        <button type="button" title={words} aria-label={words} className="shrink-0 cursor-pointer rounded-md">
          <Badge tone={rating?.tone ?? "neutral"} dot className="tabular-nums">
            {conduct ? `${conduct.rating}%` : "–"}
          </Badge>
        </button>
      }
    >
      <p className="m-0 font-semibold text-gray-900">{words}</p>
      {conduct ? (
        <>
          <p className="m-0 mt-1 text-xs text-gray-500">
            {conduct.kinds.length ? "" : "Nothing bad in "}
            {formatNumber(conduct.messages)} {conduct.messages === 1 ? "message" : "messages"}
            {conduct.kinds.length ? " read, with these bad ones:" : "."}
          </p>
          {conduct.kinds.length ? (
            <ul className="m-0 mt-2 list-none space-y-1.5 p-0">
              {conduct.kinds.map(({ kind, count }) => (
                <li key={kind} className="m-0 flex items-center justify-between gap-3">
                  <Badge tone={KINDS[kind].tone}>{KINDS[kind].label}</Badge>
                  <span className="text-ui tabular-nums">{formatNumber(count)}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ) : null}
      <p className="m-0 mt-3 border-t border-line pt-3 text-xs text-gray-500">
        The AI reads a chat about half a minute after the last message. Everybody starts at 100%. Bad words and threats take points off, and
        polite messages earn them back. A complaint is not bad behaviour.
      </p>
    </Popover>
  );
};
