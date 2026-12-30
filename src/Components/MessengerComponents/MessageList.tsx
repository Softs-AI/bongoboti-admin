import { Avatar, formatDayTime, formatTimeOfDay } from "@/Components/ui";
import { MessengerConversation, MessengerMessage } from "@/Types/messengerTypes";
import { Fragment } from "react";
import { FiCheck, FiCpu, FiEye, FiUser } from "react-icons/fi";
import MessageBubble from "./MessageBubble";
import { customerName, dayOf, showMessage } from "./messengerUtils";

/** Messages closer together than this share one name and time. */
const GROUP_GAP_MS = 5 * 60 * 1000;

const senderOf = (message: MessengerMessage) =>
  message.from === "ai"
    ? "AI"
    : message.from === "page"
      ? "Staff, in Meta's inbox"
      : message.from === "admin"
        ? message.adminName || "Staff"
        : "";

interface Group {
  messages: MessengerMessage[];
  /** Set on the first group of a day. */
  day: string;
}

const groupMessages = (messages: MessengerMessage[]) => {
  const groups: Group[] = [];
  messages.forEach((message, index) => {
    const before = messages[index - 1];
    const newDay = !before || dayOf(before.sentAt) !== dayOf(message.sentAt);
    const joins =
      !newDay &&
      before.from === message.from &&
      before.adminName === message.adminName &&
      new Date(message.sentAt).getTime() - new Date(before.sentAt).getTime() < GROUP_GAP_MS;
    if (joins) groups[groups.length - 1].messages.push(message);
    else groups.push({ messages: [message], day: newDay ? dayOf(message.sentAt) : "" });
  });
  return groups;
};

/** Each product goes out as a message of its own; those in a row are shown side by side. */
const inRows = (run: MessengerMessage[]) => {
  const onlyProducts = (m: MessengerMessage) => m.products.length > 0 && !m.text && !m.attachments.length && !m.replyTo;
  const rows: MessengerMessage[][] = [];
  run.forEach((message, index) => {
    if (index && onlyProducts(message) && onlyProducts(run[index - 1])) rows[rows.length - 1].push(message);
    else rows.push([message]);
  });
  return rows;
};

/**
 * The last of our messages the customer has seen, and the newest one if they have not.
 * Whoever writes has the chat open, so their own messages count too.
 */
const seenUpTo = (messages: MessengerMessage[], { customerReadAt, lastCustomerMessageAt }: MessengerConversation) => {
  const seenAt = Math.max(...[customerReadAt, lastCustomerMessageAt].map((at) => (at ? new Date(at).getTime() : 0)));
  const ours = messages.filter((m) => m.from !== "customer");
  const newest = ours[ours.length - 1];
  const seen = ours.filter((m) => new Date(m.sentAt).getTime() <= seenAt).pop();
  return { seenId: seen?._id, sentId: newest?._id === seen?._id ? undefined : newest?._id, seenAt: new Date(seenAt).toISOString() };
};

const Receipt = ({ seenAt }: { seenAt?: string }) =>
  seenAt ? (
    <span title={`The customer saw everything up to here, ${formatDayTime(seenAt)}`} className="flex items-center gap-1 font-medium text-emerald-700">
      <FiEye aria-hidden className="size-3.5 shrink-0" /> Seen {formatTimeOfDay(seenAt)}
    </span>
  ) : (
    <span title="No sign yet that the customer opened it" className="flex items-center gap-1">
      <FiCheck aria-hidden className="size-3.5 shrink-0" /> Sent
    </span>
  );

interface MessageListProps {
  messages: MessengerMessage[];
  conversation: MessengerConversation;
}

/** The conversation, by day, with one name and time per run of messages. */
const MessageList = ({ messages, conversation }: MessageListProps) => {
  const { seenId, sentId, seenAt } = seenUpTo(messages, conversation);
  const receiptOf = (id: string) => (id === seenId ? <Receipt seenAt={seenAt} /> : id === sentId ? <Receipt /> : null);
  return (
    <ul aria-live="polite" className="m-0 flex list-none flex-col gap-5 p-0">
      {groupMessages(messages).map(({ messages: run, day }) => {
        const last = run[run.length - 1];
        const mine = last.from !== "customer";
        const SenderIcon = last.from === "ai" ? FiCpu : FiUser;
        return (
          <li key={run[0]._id} className="m-0">
            {day ? (
              <p className="m-0 mb-5 flex items-center gap-3 text-xs font-medium text-gray-500 before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
                {day}
              </p>
            ) : null}
            <div className={`flex items-end gap-2.5 ${mine ? "justify-end" : ""}`}>
              {mine ? null : <Avatar name={customerName(conversation)} className="mb-5.5 @max-md:hidden" />}
              <div
                className={`flex max-w-[85%] min-w-0 flex-col gap-1 @3xl:max-w-[min(70%,36rem)] ${mine ? "items-end" : "items-start"}`}
              >
                {inRows(run).map((row) => {
                  const bubbles = row.map((message) => (
                    <MessageBubble
                      key={message._id}
                      message={message}
                      mine={mine}
                      last={message === last}
                      onOpenQuote={
                        messages.some((m) => m._id === message.replyTo?.id) ? () => showMessage(message.replyTo!.id) : undefined
                      }
                    />
                  ));
                  const receipt = row.map((m) => (m === last ? null : receiptOf(m._id))).find(Boolean);
                  return (
                    <Fragment key={row[0]._id}>
                      {row.length > 1 ? (
                        <div className={`my-1 flex max-w-full flex-wrap gap-2 ${mine ? "justify-end" : ""}`}>{bubbles}</div>
                      ) : (
                        bubbles
                      )}
                      {receipt ? <p className="m-0 px-1 py-0.5 text-xs text-gray-500">{receipt}</p> : null}
                    </Fragment>
                  );
                })}
                <p title={formatDayTime(last.sentAt)} className="m-0 mt-0.5 flex items-center gap-1.5 px-1 text-xs text-gray-500">
                  {mine ? (
                    <>
                      <SenderIcon aria-hidden className="size-3 shrink-0" />
                      <span className="font-medium text-gray-700">{senderOf(last)}</span>
                    </>
                  ) : null}
                  <span className="tabular-nums">{formatTimeOfDay(last.sentAt)}</span>
                  {receiptOf(last._id) ? (
                    <>
                      <span aria-hidden>·</span>
                      {receiptOf(last._id)}
                    </>
                  ) : null}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export default MessageList;
