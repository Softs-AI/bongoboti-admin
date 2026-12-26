import { formatDayTime, formatTaka } from "@/Components/ui";
import { AWS_IMAGE_URL, CLIENT_SIDE_URL } from "@/environment/environment";
import { MessengerMessage } from "@/Types/messengerTypes";

const imageUrl = (key: string) =>
  key.startsWith("http") ? key : `${AWS_IMAGE_URL}/${key.replace(/^\/+/, "")}`;

/** Without the marks that tell the AI what kind of note it is. */
const plainNote = (heard: string) => heard.replace(/^\[voice message\] /gm, "").replace(/^\[photo: ([\s\S]*?)\]$/gm, "$1");

const senderOf = (message: MessengerMessage) =>
  message.from === "ai"
    ? "AI"
    : message.from === "page"
      ? "Staff, in Meta's inbox"
      : message.from === "admin"
        ? message.adminName || "Staff"
        : "";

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

const MessageBubble = ({ message }: { message: MessengerMessage }) => {
  const mine = message.from !== "customer";
  const sender = senderOf(message);
  return (
    <li className={`m-0 flex flex-col ${mine ? "items-end" : "items-start"}`}>
      <div className="flex max-w-[85%] flex-col gap-2 @xl:max-w-[70%]">
        {message.text ? (
          <p
            className={`m-0 rounded-2xl px-3.5 py-2 text-sm break-words whitespace-pre-line text-gray-900 ${
              mine ? "rounded-br-sm bg-brand-100" : "rounded-bl-sm border border-line bg-surface"
            }`}
          >
            {message.text}
          </p>
        ) : null}
        {message.attachments.map((attachment, index) => (
          <Attachment key={index} {...attachment} mine={mine} />
        ))}
        {message.heard ? (
          <p className="m-0 text-xs break-words whitespace-pre-line text-gray-500">AI understood: {plainNote(message.heard)}</p>
        ) : null}
        {message.products.length ? (
          <ul className="m-0 list-none divide-y divide-line rounded-md border border-line bg-surface p-0">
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
      </div>
      <span className="mt-1 text-xs text-gray-500">
        {[sender, formatDayTime(message.sentAt)].filter(Boolean).join(" · ")}
      </span>
    </li>
  );
};

export default MessageBubble;
