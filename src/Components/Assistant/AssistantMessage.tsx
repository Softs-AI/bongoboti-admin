import { Button, IconButton } from "@/Components/ui";
import type { ChatEntry } from "@/hooks/useAssistantChat";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiCheck, FiCopy } from "react-icons/fi";
import ActionConfirmCard from "./ActionConfirmCard";
import { AssistantDataCards, AssistantProductCards } from "./AssistantDataCards";
import { followUpPrompts, isBangla, summarizeToolCalls } from "./assistantHelpers";
import AssistantMark from "./AssistantMark";
import AssistantReplyText from "./AssistantReplyText";

interface AssistantMessageProps {
  entry: ChatEntry;
  /** True while a reply is awaited, which disables the buttons that send. */
  busy: boolean;
  /** True for the newest message, which also offers what to ask next. */
  latest: boolean;
  onRetry: (id: string) => void;
  /** Reloads the stored chat to see whether a send of unknown outcome went through. */
  onRefresh: (id: string) => void;
  onDiscard: (id: string) => void;
  onAsk: (prompt: string) => void;
  onNavigate: (path: string) => void;
  onAnswerAction: (id: string, decision: "yes" | "no") => Promise<void>;
}

const CopyReply = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy the reply.");
    }
  };
  return (
    <IconButton label={copied ? "Copied" : "Copy reply"} onClick={() => void copy()}>
      {copied ? <FiCheck className="size-3.5" /> : <FiCopy className="size-3.5" />}
    </IconButton>
  );
};

const UserMessage = ({
  entry,
  busy,
  onRetry,
  onRefresh,
  onDiscard,
}: Pick<AssistantMessageProps, "entry" | "busy" | "onRetry" | "onRefresh" | "onDiscard">) => (
  <div data-chat-entry="user" className="flex flex-col items-end gap-2">
    <div className="max-w-[85%] rounded-lg rounded-br-sm bg-brand-600 px-3.5 py-2.5 text-sm text-white">
      {entry.previews?.length ? (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {entry.previews.map((url) => (
            <img key={url} src={url} alt="Attached" className="size-14 rounded-md object-cover" />
          ))}
        </div>
      ) : entry.imageCount ? (
        <p className="m-0 mb-1 text-xs text-white/80">
          {entry.imageCount === 1 ? "1 photo attached" : `${entry.imageCount} photos attached`}
        </p>
      ) : null}
      <p className="m-0 break-words whitespace-pre-wrap">{entry.content}</p>
    </div>
    {entry.failed ? (
      <div
        role="alert"
        className="max-w-[85%] rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
      >
        <p className="m-0">{entry.failed.message}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {entry.failed.retry === "safe" ? (
            <Button size="sm" disabled={busy} onClick={() => onRetry(entry.id)}>
              Retry
            </Button>
          ) : null}
          {entry.failed.ambiguous ? (
            <Button size="sm" disabled={busy} onClick={() => onRefresh(entry.id)}>
              Refresh chat
            </Button>
          ) : null}
          <Button size="sm" onClick={() => onDiscard(entry.id)}>
            {entry.failed.retry === "safe" ? "Dismiss" : "Edit message"}
          </Button>
        </div>
      </div>
    ) : null}
  </div>
);

/**
 * One message. Text is always built as React elements, never as HTML, so words
 * the model echoes from shop data cannot inject markup.
 */
export default function AssistantMessage(props: AssistantMessageProps) {
  const { entry, busy, latest, onAsk, onNavigate, onAnswerAction } = props;
  if (entry.role === "user") return <UserMessage {...props} />;

  const tools = summarizeToolCalls(entry.toolCalls);
  // A card waiting for an answer is the next step; suggestions would compete.
  const followUps =
    latest && !busy && entry.action?.status !== "pending"
      ? followUpPrompts(entry, isBangla(entry.content))
      : [];

  return (
    <article aria-label="Advance AI" className="group/reply flex min-w-0 items-start gap-3">
      <span className="hidden @2xl:block">
        <AssistantMark />
      </span>
      <div className="min-w-0 flex-1 @2xl:pt-1">
        {tools.length > 0 ? (
          <p className="m-0 mb-1.5 text-xs text-gray-500">
            {tools.map((tool) => (tool.failed ? `${tool.label} (failed)` : tool.label)).join(" · ")}
          </p>
        ) : null}
        {entry.content.trim() ? (
          <div className="flex items-start gap-1">
            <div className="min-w-0 flex-1 text-sm leading-relaxed">
              <AssistantReplyText text={entry.content} />
            </div>
            <span className="opacity-0 transition-opacity duration-150 group-hover/reply:opacity-100 focus-within:opacity-100">
              <CopyReply text={entry.content} />
            </span>
          </div>
        ) : null}
        {entry.products?.length ? <AssistantProductCards products={entry.products} /> : null}
        {entry.cards?.length ? <AssistantDataCards cards={entry.cards} /> : null}
        {entry.action ? (
          <ActionConfirmCard
            action={entry.action}
            onNavigate={onNavigate}
            onAnswer={(decision) => onAnswerAction(entry.id, decision)}
          />
        ) : null}
        {followUps.length > 0 ? (
          <div aria-label="Ask next" className="mt-3 flex flex-wrap gap-2">
            {followUps.map((prompt) => (
              <Button key={prompt} size="sm" onClick={() => onAsk(prompt)}>
                {prompt}
              </Button>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
