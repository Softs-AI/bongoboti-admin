import { Avatar, Badge, Button, ErrorState, formatDayTime, IconButton, Motif, Skeleton, Switch } from "@/Components/ui";
import {
  getMessengerConversation,
  markMessengerRead,
  MESSENGER_KEY,
  sendOrderUpdate,
  setMessengerAi,
  settleMessengerConversation,
} from "@/services/messengerServices";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FiAlertTriangle, FiArrowLeft, FiCheck, FiClock, FiCpu, FiList, FiPackage, FiShoppingBag, FiUser, FiUserCheck } from "react-icons/fi";
import { errorText } from "../Assistant/settings/errorText";
import { ConductButton } from "./Conduct";
import ConversationNotice from "./ConversationNotice";
import CustomerHistory from "./CustomerHistory";
import CustomerOrders from "./CustomerOrders";
import ConversationHandling from "./ConversationHandling";
import DraftPanel from "./DraftPanel";
import MessageList from "./MessageList";
import ReplyBox from "./ReplyBox";
import { customerName } from "./messengerUtils";

const ConversationView = ({ id, onBack }: { id: string; onBack: () => void }) => {
  const queryClient = useQueryClient();
  const endRef = useRef<HTMLDivElement>(null);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [handlingOpen, setHandlingOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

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
  // Pictures and fonts arrive after the text, so the end is kept in view until someone scrolls up.
  useEffect(() => {
    const content = endRef.current?.parentElement;
    const box = content?.parentElement;
    if (!content || !box) return;
    let atEnd = true;
    const toEnd = () => {
      if (atEnd) box.scrollTop = box.scrollHeight;
    };
    const onScroll = () => {
      atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    };
    toEnd();
    const observer = new ResizeObserver(toEnd);
    observer.observe(content);
    box.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      box.removeEventListener("scroll", onScroll);
    };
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
  const update = useMutation({
    mutationFn: sendOrderUpdate,
    onSuccess: () => toast.success("Order update sent."),
    onError: (cause) => toast.error(errorText(cause)),
    onSettled: refresh,
  });
  const paused = Boolean(conversation?.aiPausedUntil && new Date(conversation.aiPausedUntil) > new Date());

  const aiAnswers = Boolean(latest?.aiEnabled && conversation?.aiOn && !paused && !latest.restricted);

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
      <header className="flex shrink-0 items-center gap-2.5 border-b border-line bg-surface px-3 py-2.5 @3xl:gap-3 @3xl:px-5 @3xl:py-3">
        <span className="-mr-1 @3xl:hidden">
          <IconButton size="md" label="Back to the list" onClick={onBack}>
            <FiArrowLeft className="size-4" />
          </IconButton>
        </span>
        <Avatar name={customerName(conversation)} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2 @max-md:flex-col @max-md:items-start @max-md:gap-1">
            <h2 className="m-0 flex max-w-full min-w-0 text-heading font-semibold text-gray-900">
              <button
                type="button"
                title="Show their orders"
                onClick={() => setOrdersOpen(true)}
                className="min-w-0 truncate rounded-sm text-left underline-offset-2 hover:text-brand-600 hover:underline"
              >
                {customerName(conversation)}
              </button>
            </h2>
            <ConductButton conduct={conversation.conduct} />
            {conversation.urgent ? <Badge tone="danger">Urgent</Badge> : null}
          </div>
          {/* On a phone the switch and the notices below say the same. */}
          <p className="m-0 mt-0.5 flex items-center gap-1.5 text-xs text-gray-500 @max-md:hidden">
            <span aria-hidden className={`size-1.5 shrink-0 rounded-full ${aiAnswers ? "bg-emerald-500" : "bg-gray-400"}`} />
            {aiAnswers ? "AI is answering" : latest.restricted ? "Messages paused by Meta" : "Staff answers"}
            {conversation.assignedTo ? <span className="truncate">· given to {conversation.assignedTo.name}</span> : null}
          </p>
        </div>
        <label
          className={`flex h-(--control-md) shrink-0 cursor-pointer items-center gap-2 rounded-md border pr-2 pl-2.5 text-ui font-medium transition-colors duration-150 ${
            conversation.aiOn
              ? "border-brand-200 bg-brand-50 text-brand-700"
              : "border-field bg-surface text-gray-700 hover:border-gray-400"
          }`}
        >
          <FiCpu aria-hidden className={`size-4 ${conversation.aiOn ? "" : "text-gray-500"}`} />
          <span>
            AI<span className="@max-md:hidden"> replies</span>
          </span>
          <Switch
            aria-label="AI replies"
            checked={conversation.aiOn}
            disabled={ai.isLoading}
            onChange={(aiOn) => ai.mutate({ id, aiOn })}
          />
        </label>
        {/* On a phone the name opens them. */}
        <span className="@max-md:hidden">
          <IconButton size="md" label="Orders" className="border border-field bg-surface" onClick={() => setOrdersOpen(true)}>
            <FiShoppingBag aria-hidden className="size-4" />
          </IconButton>
        </span>
        <IconButton
          size="md"
          label={conversation.notes?.length ? `Person and notes (${conversation.notes.length})` : "Person and notes"}
          className={`border bg-surface ${conversation.notes?.length ? "border-brand-200 text-brand-700" : "border-field"}`}
          onClick={() => setHandlingOpen(true)}
        >
          <FiUserCheck aria-hidden className="size-4" />
        </IconButton>
        <IconButton
          size="md"
          label="Customer history"
          className="border border-field bg-surface"
          onClick={() => setHistoryOpen(true)}
        >
          <FiList aria-hidden className="size-4" />
        </IconButton>
      </header>
      <CustomerOrders id={id} name={customerName(conversation)} open={ordersOpen} onClose={() => setOrdersOpen(false)} />
      <ConversationHandling conversation={conversation} open={handlingOpen} onClose={() => setHandlingOpen(false)} />
      <CustomerHistory
        id={id}
        name={customerName(conversation)}
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
      />
      {latest.draft ? <DraftPanel draft={latest.draft} /> : null}
      {conversation.needsHuman ? (
        <ConversationNotice
          tone="warning"
          icon={<FiUser />}
          title="This customer needs a person"
          action={
            <Button
              size="sm"
              aria-label="Mark as done"
              icon={<FiCheck aria-hidden className="size-4" />}
              loading={settle.isLoading}
              onClick={() => settle.mutate(id)}
            >
              <span className="@max-md:hidden">Mark as done</span>
              <span className="@md:hidden">Done</span>
            </Button>
          }
        >
          {conversation.humanReason}
        </ConversationNotice>
      ) : null}
      {conversation.lateUpdate && latest.canReply ? (
        <ConversationNotice
          icon={<FiPackage />}
          title="Order update ready to send"
          action={
            <Button size="sm" loading={update.isLoading} onClick={() => update.mutate(id)}>
              Send update
            </Button>
          }
        >
          <span className="block max-h-32 overflow-y-auto whitespace-pre-line">{conversation.lateUpdate.text}</span>
        </ConversationNotice>
      ) : null}
      {latest.restricted ? (
        <ConversationNotice tone="warning" icon={<FiAlertTriangle />} title="Meta has paused messages from your Page">
          A reply from here may not go out. If it is urgent, call the customer.
        </ConversationNotice>
      ) : null}
      {!latest.aiEnabled && conversation.aiOn ? (
        <ConversationNotice icon={<FiCpu />} title="AI is off for the whole Page">
          Nobody answers unless you do.
        </ConversationNotice>
      ) : null}
      {latest.aiEnabled && conversation.aiOn && paused ? (
        <ConversationNotice
          icon={<FiClock />}
          title="AI is waiting"
          action={
            <Button size="sm" loading={ai.isLoading} onClick={() => ai.mutate({ id, aiOn: true })}>
              Let AI answer
            </Button>
          }
        >
          Staff replied, so AI waits until {formatDayTime(conversation.aiPausedUntil)}.
        </ConversationNotice>
      ) : null}
      <div className="relative min-h-0 flex-1">
        <Motif size={44} className="text-brand-600/5" />
        <div className="relative flex h-full flex-col overflow-y-auto overscroll-contain px-3 py-4 @3xl:px-5 @3xl:py-5">
          {/* A short conversation sits above the reply box, not at the top. */}
          <div className="mt-auto">
            {query.hasNextPage ? (
              <div className="mb-5 text-center">
                <Button size="sm" loading={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
                  Show earlier messages
                </Button>
              </div>
            ) : null}
            <MessageList messages={messages} conversation={conversation} />
            <div ref={endRef} />
          </div>
        </div>
      </div>

      <div className="shrink-0 border-t border-line bg-surface px-3 py-2.5 @3xl:px-5 @3xl:py-3">
        {latest.canReply ? (
          <ReplyBox id={id} />
        ) : (
          <p className="m-0 text-ui text-gray-500">
            7 days have passed since the customer&apos;s last message. You can reply when they write again.
          </p>
        )}
      </div>
    </>
  );
};

export default ConversationView;
