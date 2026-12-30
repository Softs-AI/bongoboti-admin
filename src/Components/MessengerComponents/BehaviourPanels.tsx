import { Badge, CellMain, Column, DataTable, EmptyState, formatDayTime, formatNumber, Panel, Popover } from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { AgentConduct, FlaggedMessage, MessengerReport } from "@/Types/messengerTypes";
import { FiSmile } from "react-icons/fi";
import { Link } from "react-router-dom";
import { KINDS, kindsText, ratingOf } from "./conductWords";
import { customerName } from "./messengerUtils";

type Behaviour = MessengerReport["behaviour"];
type Customer = Behaviour["customers"]["list"][number];

const chatLink = (id: string) => `${ROUTES.MESSENGER}?conversation=${id}`;

const writer = ({ by, adminName, customer }: FlaggedMessage) =>
  by === "customer" ? customerName(customer) : by === "ai" ? "AI" : by === "page" ? "Facebook inbox" : adminName;

/** How many customers it went well with; a click tells what was wrong with the others. */
export const HandlingReasons = ({ conduct: { well, judged, notes } }: { conduct: AgentConduct }) => {
  const text = `${formatNumber(well)} of ${formatNumber(judged)} customers`;
  if (!notes.length) return <>{text}</>;
  return (
    <Popover
      label="What did not go well"
      align="end"
      className="w-80 p-4"
      trigger={
        <button
          type="button"
          title="See what did not go well"
          className="cursor-pointer rounded-sm underline decoration-gray-300 underline-offset-4 hover:text-brand-600"
        >
          {text}
        </button>
      }
    >
      <p className="m-0 font-semibold text-gray-900">What did not go well</p>
      <ul className="m-0 mt-2 max-h-72 list-none divide-y divide-line overflow-y-auto p-0">
        {[...notes].reverse().map((note) => (
          <li key={note.conversationId} className="m-0 py-2.5">
            <div className="flex items-center justify-between gap-3">
              <Badge tone={note.result === "poorly" ? "danger" : "warning"}>{note.result === "poorly" ? "Poorly" : "Partly"}</Badge>
              <Link to={chatLink(note.conversationId)} className="rounded-sm text-xs font-medium text-brand-600 hover:underline">
                Open chat
              </Link>
            </div>
            <p className="m-0 mt-1 text-ui whitespace-normal">{note.why || "No reason was given."}</p>
          </li>
        ))}
      </ul>
    </Popover>
  );
};

const customerColumns: Column<Customer>[] = [
  {
    key: "name",
    header: "Customer",
    // Takes the width that is left and truncates inside it.
    className: "w-full max-w-0",
    cell: (row) => (
      <CellMain
        title={customerName(row)}
        meta={`${formatNumber(row.messages)} ${row.messages === 1 ? "message" : "messages"}, ${kindsText(row.kinds).toLowerCase() || "nothing bad"}`}
        to={chatLink(row.id)}
      />
    ),
  },
  {
    key: "rating",
    header: "Behaviour",
    align: "right",
    sortable: true,
    sortValue: (row) => row.rating,
    cell: (row) => (
      <Badge tone={ratingOf(row.rating).tone} dot className="tabular-nums">
        {row.rating}% {ratingOf(row.rating).label}
      </Badge>
    ),
  },
];

/** How customers behaved, and every bad message with who wrote it. */
const BehaviourPanels = ({ behaviour: { customers, flagged, flaggedTotal } }: { behaviour: Behaviour }) => {
  const counts = [
    `${formatNumber(customers.polite)} polite`,
    `${formatNumber(customers.mixed)} mixed`,
    `${formatNumber(customers.difficult)} difficult`,
    customers.unrated ? `${formatNumber(customers.unrated)} not rated yet` : "",
  ].filter(Boolean);
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <Panel flush className="overflow-hidden" title="Customer behaviour" description={`${counts.join(", ")}. The lowest ratings come first.`}>
        <DataTable
          bare
          label="Customers by behaviour"
          rows={customers.list}
          rowKey={(row) => row.id}
          columns={customerColumns}
          empty={<EmptyState title="Nobody rated yet" message="The AI rates a chat about half a minute after the last message." />}
        />
      </Panel>
      <Panel
        flush
        className="overflow-hidden"
        title="Bad messages"
        description={
          flaggedTotal > flagged.length
            ? `${formatNumber(flagged.length)} of ${formatNumber(flaggedTotal)}. The team's and the AI's come first.`
            : "Rude words, insults, hate, sexual remarks and threats. The team's and the AI's come first."
        }
      >
        {flagged.length ? (
          <ul className="m-0 max-h-120 list-none divide-y divide-line overflow-y-auto p-0">
            {flagged.map((message) => (
              <li key={message.id} className="m-0 px-5 py-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-ui font-medium text-gray-900">{writer(message)}</span>
                  <Badge>{message.by === "customer" ? "Customer" : message.by === "ai" ? "AI" : "Team"}</Badge>
                  <Badge tone={KINDS[message.kind].tone}>{KINDS[message.kind].label}</Badge>
                  <Link
                    to={chatLink(message.conversationId)}
                    className="ml-auto rounded-sm text-xs font-medium text-brand-600 hover:underline"
                  >
                    Open chat
                  </Link>
                </div>
                <p className="m-0 mt-1 text-ui break-words whitespace-pre-line text-gray-700">{message.text || "The message is gone."}</p>
                <p className="m-0 mt-0.5 text-xs text-gray-500">
                  {formatDayTime(message.at)}
                  {message.by === "customer" ? "" : `, to ${customerName(message.customer)}`}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={<FiSmile />} title="No bad messages" message="Nothing rude or violent was found in the chats read so far." />
        )}
      </Panel>
    </div>
  );
};

export default BehaviourPanels;
