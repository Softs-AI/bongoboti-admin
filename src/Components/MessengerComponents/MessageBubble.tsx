import { formatTaka } from "@/Components/ui";
import { CLIENT_SIDE_URL } from "@/environment/environment";
import { MessengerMessage } from "@/Types/messengerTypes";
import MessageQuote from "./MessageQuote";
import { imageUrl, messageElementId } from "./messengerUtils";

/** Without the marks that tell the AI what kind of note it is. */
const plainNote = (heard: string) =>
  heard
    .replace(/^\[voice message\] /gm, "")
    .replace(/^\[photo: ([\s\S]*?)\]$/gm, "$1")
    .replace(/ \(id [^)]*\)/g, "")
    .replace(" SAME AS OUR PRODUCT:", "\nSame as our product:")
    .replace(" NOT FOUND IN OUR SHOP. MOST ALIKE:", "\nNot found in our shop. Most alike:");

const Attachment = ({ type, url: address, mine }: { type: string; url: string; mine: boolean }) => {
  const url = address ? imageUrl(address) : "";
  if (!url.startsWith("https://")) return <p className="m-0 text-xs text-gray-500">[{type}]</p>;
  if (type === "image" || type === "sticker")
    return (
      <a href={url} target="_blank" rel="noreferrer">
        <img src={url} alt={mine ? "Sent by us" : "Sent by the customer"} className={`rounded-md object-contain ${type === "sticker" ? "max-h-16" : "max-h-64"}`} />
      </a>
    );
  if (type === "audio") return <audio controls src={url} className="max-w-full" />;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="text-sm text-brand-600 underline">
      Open {type}
    </a>
  );
};

interface MessageBubbleProps {
  message: MessengerMessage;
  mine: boolean;
  last: boolean;
  /** Set when the message it answers is on the page. */
  onOpenQuote?: () => void;
}

/** One message: what it answers, text, files, products and the reaction to it. Name and time belong to its group. */
const MessageBubble = ({ message, mine, last, onOpenQuote }: MessageBubbleProps) => (
  <div id={messageElementId(message._id)} className={`flex max-w-full min-w-0 flex-col gap-1.5 ${mine ? "items-end" : "items-start"}`}>
    {message.replyTo && (message.isReaction || !message.text) ? (
      <div className="max-w-full rounded-2xl border border-line bg-surface p-1.5 shadow-control">
        <MessageQuote quote={message.replyTo} reaction={message.isReaction ? message.text : ""} onOpen={onOpenQuote} />
      </div>
    ) : null}
    {message.replyTo && message.text && !message.isReaction ? (
      <div className={`max-w-full rounded-2xl border border-line bg-surface p-1.5 shadow-control ${last ? "rounded-bl-sm" : ""}`}>
        <MessageQuote quote={message.replyTo} onOpen={onOpenQuote} />
        <p className="m-0 px-2.5 pt-2 pb-1 text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-gray-900">{message.text}</p>
      </div>
    ) : message.text && !(message.isReaction && message.replyTo) ? (
      <p
        className={`m-0 max-w-full rounded-2xl px-4 py-2.5 text-sm leading-relaxed wrap-anywhere whitespace-pre-line ${
          mine
            ? `bg-brand-600 text-white ${last ? "rounded-br-sm" : ""}`
            : `border border-line bg-surface text-gray-900 shadow-control ${last ? "rounded-bl-sm" : ""}`
        }`}
      >
        {message.text}
      </p>
    ) : null}
    {message.attachments.map((attachment, index) => (
      <Attachment key={index} {...attachment} mine={mine} />
    ))}
    {message.heard && message.from === "customer" ? (
      <p className="m-0 text-xs break-words whitespace-pre-line text-gray-500">AI understood: {plainNote(message.heard)}</p>
    ) : null}
    {message.products.length ? (
      <ul className="m-0 list-none divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface p-0 shadow-control">
        {message.products.map((product) => (
          <li key={product.id} className="m-0">
            <a
              href={`${CLIENT_SIDE_URL}/product/${product.slug}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 px-3 py-2 transition-colors hover:bg-gray-50"
            >
              {product.mainImageUrl ? (
                <img src={imageUrl(product.mainImageUrl)} alt="" className="size-10 shrink-0 rounded object-cover" />
              ) : null}
              <span className="min-w-0 flex-1 truncate text-ui font-medium text-gray-900">{product.name}</span>
              <span className="shrink-0 text-ui text-gray-900 tabular-nums">
                {formatTaka(product.discountPrice || product.price)}
              </span>
            </a>
          </li>
        ))}
      </ul>
    ) : null}
    {message.reaction ? (
      <span
        role="img"
        aria-label={`The customer reacted with ${message.reaction}`}
        title="The customer's reaction"
        // Sits on the lower edge of the message, as in Messenger.
        className={`relative z-1 -mt-4 flex size-7 items-center justify-center rounded-full border border-line bg-surface text-base leading-none shadow-control ${mine ? "mr-3" : "ml-3"}`}
      >
        {message.reaction}
      </span>
    ) : null}
  </div>
);

export default MessageBubble;
