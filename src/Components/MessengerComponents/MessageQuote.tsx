import { MessengerQuote } from "@/Types/messengerTypes";
import { FiCornerUpLeft } from "react-icons/fi";
import { imageUrl } from "./messengerUtils";

const FILE_NAMES: Record<string, string> = { image: "Photo", audio: "Voice message", video: "Video", sticker: "Sticker" };

const ownerOf = ({ from, adminName }: MessengerQuote) =>
  from === "customer" ? "their own message" : from === "ai" ? "AI" : from === "admin" ? adminName || "Staff" : "Staff";

interface MessageQuoteProps {
  quote: MessengerQuote;
  /** The emoji, when the customer only reacted. */
  reaction?: string;
  /** Goes to the message. Left out when it is not on the page. */
  onOpen?: () => void;
}

/** The message that a customer answered or reacted to, above what they wrote. */
const MessageQuote = ({ quote, reaction, onOpen }: MessageQuoteProps) => {
  const picture = quote.image ? imageUrl(quote.image) : "";
  const box = "flex max-w-full min-w-0 items-center gap-2.5 rounded-r-lg border border-line border-l-3 border-l-brand-600 bg-gray-50 py-1.5 pr-3 pl-2 text-left";
  const content = (
    <>
      {picture.startsWith("https://") ? <img src={picture} alt="" className="size-9 shrink-0 rounded object-cover object-top" /> : null}
      <span className="line-clamp-2 min-w-0 text-xs leading-relaxed wrap-anywhere text-gray-700">
        {quote.text || FILE_NAMES[quote.file] || "Message"}
      </span>
    </>
  );
  return (
    <div className="flex max-w-full min-w-0 flex-col items-start gap-1">
      <p className="m-0 flex items-center gap-1.5 px-1 text-xs text-gray-500">
        {reaction ? <span className="text-base leading-none">{reaction}</span> : <FiCornerUpLeft aria-hidden className="size-3 shrink-0" />}
        <span>
          {reaction ? "Reacted to" : "Replied to"} <span className="font-medium text-gray-700">{ownerOf(quote)}</span>
        </span>
      </p>
      {onOpen ? (
        <button type="button" title="Go to this message" onClick={onOpen} className={`${box} cursor-pointer transition-colors duration-150 hover:bg-gray-100`}>
          {content}
        </button>
      ) : (
        <div className={box}>{content}</div>
      )}
    </div>
  );
};

export default MessageQuote;
