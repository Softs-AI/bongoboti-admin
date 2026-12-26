import { Alert, Button, ErrorState, IconButton, Skeleton, Switch, TextAreaField } from "@/Components/ui";
import {
  getMessengerConversation,
  markMessengerRead,
  MESSENGER_KEY,
  replyInMessenger,
  setMessengerAi,
} from "@/services/messengerServices";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FiArrowLeft, FiSend } from "react-icons/fi";
import { errorText } from "../Assistant/settings/errorText";
import DraftPanel from "./DraftPanel";
import MessageBubble from "./MessageBubble";
import { customerName } from "./messengerUtils";

const MAX_REPLY = 1900;

const ConversationView = ({ id, onBack }: { id: string; onBack: () => void }) => {
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const query = useInfiniteQuery({
    queryKey: [MESSENGER_KEY, "conversation", id],
    queryFn: ({ pageParam }) => getMessengerConversation(id, pageParam),
    getNextPageParam: (page) => (page.hasOlder ? page.messages[0]?.sentAt : undefined),
    refetchInterval: 30_000,
  });
  const latest = query.data?.pages[0];
  const conversation = latest?.conversation;
  const messages = [...(query.data?.pages ?? [])].reverse().flatMap((page) => page.messages);
  const newestId = latest?.messages[latest.messages.length - 1]?._id;

  // Loading earlier messages leaves the newest one, and the scroll position, alone.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [newestId]);

  const unread = conversation?.unreadCount ?? 0;
  useEffect(() => {
    const read = () => {
      if (unread && !document.hidden) void markMessengerRead(id).catch(() => undefined);
    };
    read();
    // Nobody has seen what arrived in a hidden tab until they come back to it.
    document.addEventListener("visibilitychange", read);
    return () => document.removeEventListener("visibilitychange", read);
  }, [id, unread, newestId]);

  const refresh = () => queryClient.invalidateQueries({ queryKey: [MESSENGER_KEY] });

  const reply = useMutation({
    mutationFn: replyInMessenger,
    onSuccess: (_, sent) => {
      setText((current) => (current.trim() === sent.text ? "" : current));
      return refresh();
    },
    // The text stays in the box. The toast is for staff who have opened another conversation.
    onError: (cause) => {
      setError(errorText(cause));
      toast.error(`Reply not sent. ${errorText(cause)}`);
    },
  });
  const ai = useMutation({
    mutationFn: setMessengerAi,
    onSuccess: refresh,
    onError: (cause) => toast.error(errorText(cause)),
  });

  const send = () => {
    if (!text.trim() || reply.isLoading) return;
    setError("");
    reply.mutate({ id, text: text.trim() });
  };

  if (!latest || !conversation)
    return query.isError ? (
      <div className="m-auto">
        <ErrorState message="This conversation could not be loaded." onRetry={() => void query.refetch()} />
        <div className="text-center @3xl:hidden">
          <Button onClick={onBack}>Back to the list</Button>
        </div>
      </div>
    ) : (
      <div className="space-y-4 p-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="ml-auto h-10 w-1/2" />
        <Skeleton className="h-10 w-1/2" />
      </div>
    );

  return (
    <>
      <header className="flex shrink-0 items-center gap-2 border-b border-line bg-surface px-4 py-2.5">
        <span className="@3xl:hidden">
          <IconButton label="Back to the list" onClick={onBack}>
            <FiArrowLeft className="size-4" />
          </IconButton>
        </span>
        <h2 className="m-0 min-w-0 flex-1 truncate text-heading font-semibold text-gray-900">
          {customerName(conversation)}
        </h2>
        <Switch
          label="AI replies"
          checked={conversation.aiOn}
          disabled={ai.isLoading}
          onChange={(aiOn) => ai.mutate({ id, aiOn })}
        />
      </header>
      {conversation.needsHuman ? (
        <Alert tone="warning" className="m-3 mb-0 shrink-0" title="This customer needs a person">
          {conversation.humanReason}
        </Alert>
      ) : null}
      {!latest.aiEnabled && conversation.aiOn ? (
        <Alert tone="neutral" className="m-3 mb-0 shrink-0">
          AI is off for the whole Page, so nobody answers unless you do.
        </Alert>
      ) : null}
      {latest.draft ? <DraftPanel draft={latest.draft} /> : null}

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {query.hasNextPage ? (
          <div className="mb-4 text-center">
            <Button size="sm" loading={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
              Show earlier messages
            </Button>
          </div>
        ) : null}
        <ul aria-live="polite" className="m-0 flex list-none flex-col gap-4 p-0">
          {messages.map((message) => (
            <MessageBubble key={message._id} message={message} />
          ))}
        </ul>
        <div ref={endRef} />
      </div>

      <form
        className="shrink-0 border-t border-line bg-surface p-3"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        {latest.canReply ? (
          <div className="flex items-end gap-2">
            <TextAreaField
              className="min-w-0 flex-1"
              aria-label="Your reply"
              placeholder="Write a reply. AI stops in this conversation."
              rows={2}
              value={text}
              error={error || (text.length > MAX_REPLY ? `At most ${MAX_REPLY} characters.` : "")}
              onChange={(event) => {
                setText(event.target.value);
                setError("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) send();
              }}
            />
            <Button
              type="submit"
              variant="primary"
              icon={<FiSend aria-hidden className="size-4" />}
              loading={reply.isLoading}
              disabled={!text.trim() || text.length > MAX_REPLY}
            >
              Send
            </Button>
          </div>
        ) : (
          <p className="m-0 text-ui text-gray-500">
            24 hours have passed since the customer&apos;s last message. You can reply when they write again.
          </p>
        )}
      </form>
    </>
  );
};

export default ConversationView;
