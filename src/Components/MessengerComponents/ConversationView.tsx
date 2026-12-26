import { Alert, Button, ErrorState, formatDayTime, IconButton, Skeleton, Switch } from "@/Components/ui";
import {
  getMessengerConversation,
  markMessengerRead,
  MESSENGER_KEY,
  setMessengerAi,
  settleMessengerConversation,
} from "@/services/messengerServices";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { FiArrowLeft } from "react-icons/fi";
import { errorText } from "../Assistant/settings/errorText";
import DraftPanel from "./DraftPanel";
import MessageBubble from "./MessageBubble";
import ReplyBox from "./ReplyBox";
import { customerName } from "./messengerUtils";

const ConversationView = ({ id, onBack }: { id: string; onBack: () => void }) => {
  const queryClient = useQueryClient();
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

  const ai = useMutation({
    mutationFn: setMessengerAi,
    onSuccess: refresh,
    onError: (cause) => toast.error(errorText(cause)),
  });

  const settle = useMutation({
    mutationFn: settleMessengerConversation,
    onSuccess: refresh,
    onError: (cause) => toast.error(errorText(cause)),
  });
  const paused = Boolean(conversation?.aiPausedUntil && new Date(conversation.aiPausedUntil) > new Date());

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
        <Alert tone="warning" className="m-3 mb-0 shrink-0" title="This customer needs a person"
          action={
            <Button size="sm" loading={settle.isLoading} onClick={() => settle.mutate(id)}>
              Mark as done
            </Button>
          }
        >
          {conversation.humanReason}
        </Alert>
      ) : null}
      {!latest.aiEnabled && conversation.aiOn ? (
        <Alert tone="neutral" className="m-3 mb-0 shrink-0">
          AI is off for the whole Page, so nobody answers unless you do.
        </Alert>
      ) : null}
      {latest.aiEnabled && conversation.aiOn && paused ? (
        <Alert
          tone="neutral"
          className="m-3 mb-0 shrink-0"
          action={
            <Button size="sm" loading={ai.isLoading} onClick={() => ai.mutate({ id, aiOn: true })}>
              Let AI answer now
            </Button>
          }
        >
          Staff replied, so AI waits until {formatDayTime(conversation.aiPausedUntil)}.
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

      <div className="shrink-0 border-t border-line bg-surface p-3">
        {latest.canReply ? (
          <ReplyBox id={id} />
        ) : (
          <p className="m-0 text-ui text-gray-500">
            24 hours have passed since the customer&apos;s last message. You can reply when they write again.
          </p>
        )}
      </div>
    </>
  );
};

export default ConversationView;
