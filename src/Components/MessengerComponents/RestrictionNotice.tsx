import { formatDayTime } from "@/Components/ui";
import type { MessengerRestriction } from "@/Types/messengerTypes";
import { FiAlertTriangle } from "react-icons/fi";

const waitingText = (count: number) =>
  count ? `${count} ${count === 1 ? "customer is" : "customers are"} waiting. ` : "";

/** Above the list, because it holds for every customer. */
const RestrictionNotice = ({ restriction }: { restriction: MessengerRestriction }) => (
  <div role="alert" className="mx-3 mt-3 flex shrink-0 gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-gray-700">
    <FiAlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-red-600" />
    <div className="min-w-0">
      <p className="m-0 text-ui font-semibold text-gray-900">Meta has paused messages from your Page</p>
      <p className="m-0 mt-1">
        No reply has gone out since {formatDayTime(restriction.since)}. {waitingText(restriction.waiting)}The AI answers them by itself
        once Meta allows it, up to 24 hours after they wrote.
      </p>
      {restriction.reason ? <p className="m-0 mt-1 break-words">Meta says: {restriction.reason}</p> : null}
      <p className="m-0 mt-1">If it lasts, open Page Status on Facebook to see the reason and ask for a review.</p>
      <p className="m-0 mt-1 text-gray-500">Next try after {formatDayTime(restriction.nextTryAt)}</p>
    </div>
  </div>
);

export default RestrictionNotice;
