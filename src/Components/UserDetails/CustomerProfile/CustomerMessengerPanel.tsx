import { Badge, buttonClass, DescriptionList, formatDayTime, Panel } from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { CustomerProfile } from "@/services/adminCustomerProfileServices";
import { Link } from "react-router-dom";

/** What the Messenger AI noted about a customer, and when they needed a person. */
const CustomerMessengerPanel = ({ messenger }: { messenger: NonNullable<CustomerProfile["messenger"]> }) => (
  <Panel
    title="Messenger"
    description="Noted by the AI from their chat."
    actions={
      <Link to={`${ROUTES.MESSENGER}?conversation=${messenger.conversationId}`} className={buttonClass("secondary", "sm")}>
        Open chat
      </Link>
    }
  >
    {messenger.summary ? <p className="m-0 mb-4 text-ui wrap-anywhere text-gray-900">{messenger.summary}</p> : null}
    <DescriptionList
      items={[
        {
          label: "Likes and details",
          value: messenger.facts.length ? (
            <ul className="m-0 list-disc space-y-1 pl-4">
              {messenger.facts.map((fact) => (
                <li key={fact} className="m-0 wrap-anywhere">
                  {fact}
                </li>
              ))}
            </ul>
          ) : null,
          hidden: !messenger.facts.length,
        },
        {
          label: "Mood",
          value: <span className="first-letter:uppercase">{messenger.mood}</span>,
          hidden: !messenger.mood,
        },
        { label: "Behaviour rating", value: `${messenger.rating} of 100`, hidden: messenger.rating === null },
        { label: "Looked after by", value: messenger.assignedTo, hidden: !messenger.assignedTo },
        { label: "Last message", value: formatDayTime(messenger.lastMessageAt) },
      ]}
    />
    {messenger.cases.length ? (
      <div className="mt-4 border-t border-line pt-4">
        <h3 className="m-0 text-ui font-semibold text-gray-900">Needed a person</h3>
        <ul className="m-0 mt-2 list-none space-y-3 p-0">
          {messenger.cases.map((item) => (
            <li key={item._id} className="m-0">
              <p className="m-0 text-ui wrap-anywhere text-gray-900">{item.reason}</p>
              <p className="m-0 mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
                {formatDayTime(item.openedAt)}
                {item.closedAt ? `, settled by ${item.closedBy || "staff"}` : <Badge tone="warning">Waiting</Badge>}
              </p>
            </li>
          ))}
        </ul>
      </div>
    ) : null}
  </Panel>
);

export default CustomerMessengerPanel;
