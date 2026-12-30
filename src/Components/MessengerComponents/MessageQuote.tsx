import { MessengerQuote } from "@/Types/messengerTypes";
import { FiCornerUpLeft } from "react-icons/fi";
import { imageUrl } from "./messengerUtils";

const FILE_NAMES: Record<string, string> = { image: "Photo", audio: "Voice message", video: "Video", sticker: "Sticker" };

const REACTIONS: [RegExp, string][] = [
  [/^(?:❤|🩷|😍|🥰|💕)/u, "Loved this"],
  [/^👍/u, "Liked this"],
  [/^👎/u, "Did not like this"],
  [/^(?:😆|😂|😄)/u, "Laughed at this"],
  [/^😮/u, "Was surprised by this"],
  [/^(?:😢|😭)/u, "Was sad about this"],
  [/^(?:😠|😡)/u, "Was angry about this"],
];

const ownerOf = ({ from, adminName }: MessengerQuote) =>
  from === "customer" ? "their own message" : from === "ai" ? "AI" : (from === "admin" && adminName) || "Staff";

interface MessageQuoteProps {
  quote: MessengerQuote;
  /** The emoji, when the customer only reacted. */
  reaction?: string;
  /** Goes to the message. Left out when it is not on the page. */
  onOpen?: () => void;
}

/** The message that a customer answered or reacted to, inside their own bubble. */
const MessageQuote = ({ quote, reaction, onOpen }: MessageQuoteProps) => {
  const picture = quote.image ? imageUrl(quote.image) : "";
  const hasPicture = picture.startsWith("https://");
  const box = "flex w-full min-w-0 items-center gap-3 rounded-xl bg-brand-50 p-2 pr-4 text-left";
  const content = (
    <>
      {hasPicture || reaction ? (
        <span className="relative shrink-0">
          {hasPicture ? <img src={picture} alt="" className="block size-12 rounded-lg object-cover object-top" /> : null}
          {reaction ? (
            <span
              aria-hidden
              className={
                hasPicture
                  ? "absolute -right-2 -bottom-1.5 flex size-6 items-center justify-center rounded-full bg-surface text-sm leading-none shadow-control"
                  : "block px-1 text-2xl leading-none"
              }
            >
              {reaction}
            </span>
          ) : null}
        </span>
      ) : null}
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-brand-700">
          {reaction ? null : <FiCornerUpLeft aria-hidden className="size-3 shrink-0" />}
          {reaction ? (REACTIONS.find(([emoji]) => emoji.test(reaction))?.[1] ?? "Reacted to this") : `Reply to ${ownerOf(quote)}`}
        </span>
        <span className="mt-0.5 line-clamp-2 text-ui leading-snug wrap-anywhere text-gray-700">
          {quote.text || FILE_NAMES[quote.file] || "Message"}
        </span>
      </span>
    </>
  );
  return onOpen ? (
    <button type="button" title="Go to this message" onClick={onOpen} className={`${box} cursor-pointer transition-colors duration-150 hover:bg-brand-100`}>
      {content}
    </button>
  ) : (
    <div className={box}>{content}</div>
  );
};

export default MessageQuote;
