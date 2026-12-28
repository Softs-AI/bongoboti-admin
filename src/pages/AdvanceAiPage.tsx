import AssistantChatBody from "@/Components/Assistant/AssistantChatBody";
import AssistantMark from "@/Components/Assistant/AssistantMark";
import AssistantSettingsButton, { type AssistantSettingsHandle } from "@/Components/Assistant/AssistantSettingsButton";
import { Alert, Button, formatTimeOfDay, IconButton, SearchField, Skeleton } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { useAssistantChat } from "@/hooks/useAssistantChat";
import { useAssistantPersonal, useAssistantSettings } from "@/hooks/useAssistantSettings";
import {
  listAssistantThreads,
  openAssistantThread,
  startNewAssistantThread,
  type AssistantThreadSummary,
} from "@/services/assistantServices";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiSidebar, FiX } from "react-icons/fi";
import { useNavigate, useSearchParams } from "react-router-dom";

const CHAT_ID = /^[a-f0-9]{24}$/i;

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

const GROUPS = ["Today", "Yesterday", "Last 7 days", "Older"];

const groupOf = (iso: string): string => {
  const days = Math.round((startOfDay(new Date()) - startOfDay(new Date(iso))) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return days < 7 ? "Last 7 days" : "Older";
};

/**
 * Advance AI: the live conversation and the earlier ones. The server keeps
 * them, so the chat continues where it was left, on any device. The address
 * names the chat on screen (?chat=<id>), so a reload, a link or Back opens it.
 */
const AdvanceAiPage = () => {
  const navigate = useNavigate();
  const chat = useAssistantChat();
  const { messages, sending, loadSession } = chat;
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [search, setSearch] = useState("");
  const settingsRef = useRef<AssistantSettingsHandle>(null);
  const { userDetails }: ContextDataType = useContext(DataContext);
  const isSuperAdmin = userDetails?.role === "super-admin";
  const { data: settings } = useAssistantSettings(isSuperAdmin);
  const { data: personal } = useAssistantPersonal();
  /** The chat being opened, or "new". */
  const [busyId, setBusyId] = useState<string | null>(null);
  const [params, setParams] = useSearchParams();
  const chatParam = params.get("chat") ?? "";
  /** The chat on screen: "" for a new one, null before anything was loaded. */
  const shownRef = useRef<string | null>(null);
  /** An open or a new chat is under way; its end decides the address. */
  const workingRef = useRef(false);

  const threadsQuery = useQuery({
    queryKey: ["assistant-threads"],
    queryFn: listAssistantThreads,
    refetchOnWindowFocus: false,
    notifyOnChangeProps: "all",
  });
  const { refetch } = threadsQuery;

  const showChat = useCallback(
    (id: string) => {
      shownRef.current = id;
      setParams(id ? { chat: id } : {}, { replace: true });
    },
    [setParams],
  );

  /** Puts a chat on screen; without an id, the one that was left open. */
  const goTo = async (wanted: string) => {
    workingRef.current = true;
    if (wanted) setBusyId(wanted);
    try {
      const list = await refetch();
      let live = list.data?.current?.id ?? "";
      if (wanted && wanted !== live) {
        if (list.isError) throw list.error;
        try {
          if (!CHAT_ID.test(wanted)) throw new Error("Not a chat id");
          await openAssistantThread(wanted);
          live = wanted;
        } catch {
          toast.error("Could not open that chat.");
        }
      }
      await loadSession(true);
      showChat(live);
      void refetch();
    } catch {
      // The list did not load, so nobody knows which chat is live: keep the address.
      shownRef.current = wanted;
      toast.error("Could not open that chat.");
    } finally {
      workingRef.current = false;
      setBusyId(null);
      inputRef.current?.focus();
    }
  };
  const goToRef = useRef(goTo);
  goToRef.current = goTo;

  // The address changed: a chat was clicked, Back was pressed, or the page opened.
  useEffect(() => {
    if (workingRef.current || chatParam === shownRef.current) return;
    // A reply on its way belongs to the chat on screen, so that one stays.
    if (sending) showChat(shownRef.current ?? "");
    else void goToRef.current(chatParam);
  }, [chatParam, sending, showChat]);

  // A reply changes the live chat's title and time in the list.
  const storedCount = messages.filter((m) => !m.failed).length;
  useEffect(() => {
    if (sending || storedCount === 0 || workingRef.current) return;
    void refetch().then(({ data }) => {
      // A new chat gets its id with its first reply.
      const id = data?.current?.id;
      if (id && shownRef.current === "" && !workingRef.current) showChat(id);
    });
  }, [sending, storedCount, refetch, showChat]);

  const current = threadsQuery.data?.current ?? null;
  const liveId = current ? (current.id ?? "live") : "";

  const groups = useMemo(() => {
    const threads = threadsQuery.data?.threads ?? [];
    const all: AssistantThreadSummary[] = [
      ...(current ? [{ ...current, id: liveId }] : []),
      ...threads.filter((t) => t.id !== liveId),
    ];
    const wanted = search.trim().toLowerCase();
    const shown = all
      .filter((t) => t.title.toLowerCase().includes(wanted))
      .sort((a, b) => Date.parse(b.lastMessageAt) - Date.parse(a.lastMessageAt));
    return GROUPS.map((label) => ({
      label,
      items: shown.filter((t) => groupOf(t.lastMessageAt) === label),
    })).filter((group) => group.items.length > 0);
  }, [threadsQuery.data, current, liveId, search]);

  const blocked = sending || busyId !== null;

  const startNew = async () => {
    setHistoryOpen(false);
    if (blocked) return;
    if (messages.length > 0) {
      setBusyId("new");
      workingRef.current = true;
      try {
        await startNewAssistantThread();
        chat.reset();
        shownRef.current = "";
        setParams({});
        await refetch();
      } catch {
        toast.error("Could not start a new chat.");
      } finally {
        workingRef.current = false;
        setBusyId(null);
      }
    }
    inputRef.current?.focus();
  };

  const openThread = (id: string) => {
    setHistoryOpen(false);
    if (blocked || id === liveId) return;
    setParams({ chat: id });
  };

  const activeId = busyId && busyId !== "new" ? busyId : liveId;

  const history = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 space-y-2 p-3">
        <Button
          className="w-full"
          icon={<FiPlus aria-hidden className="size-4" />}
          loading={busyId === "new"}
          disabled={blocked}
          onClick={() => void startNew()}
        >
          New chat
        </Button>
        <SearchField
          live
          className="w-full"
          aria-label="Search chats"
          placeholder="Search chats"
          value={search}
          onSubmit={setSearch}
        />
      </div>
      <nav aria-label="Chat history" className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {threadsQuery.isLoading ? (
          <div className="space-y-2 px-1">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        ) : threadsQuery.isError ? (
          <div className="px-2 text-sm text-red-700">
            <p className="m-0 mb-2">Could not load your chats.</p>
            <Button size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        ) : groups.length === 0 ? (
          <p className="m-0 px-2 text-sm text-gray-500">
            {search.trim() ? "No chat matches that search." : "Your chats will be listed here."}
          </p>
        ) : (
          groups.map(({ label, items }) => (
            <section key={label} className="mb-3">
              <h2 className="m-0 px-2 pb-1 text-xs font-medium text-gray-500">{label}</h2>
              <ul className="m-0 list-none p-0">
                {items.map((thread) => {
                  const active = thread.id === activeId;
                  return (
                    <li key={thread.id} className="mb-0">
                      <button
                        type="button"
                        aria-current={active ? "page" : undefined}
                        disabled={blocked && !active}
                        onClick={() => openThread(thread.id)}
                        className={`flex w-full items-baseline justify-between gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors duration-150 disabled:cursor-not-allowed ${
                          active
                            ? "bg-brand-50 font-medium text-brand-700"
                            : "text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        <span className="min-w-0 truncate">{thread.title}</span>
                        {label === "Today" ? (
                          <span className="shrink-0 text-xs font-normal text-gray-500 tabular-nums">
                            {formatTimeOfDay(thread.lastMessageAt)}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </nav>
    </div>
  );

  return (
    // On a phone it fills the page area edge to edge, like a chat app.
    <div className="@container relative flex h-full min-h-[420px] overflow-hidden rounded-lg border border-line bg-canvas shadow-panel max-sm:absolute max-sm:inset-0 max-sm:h-auto max-sm:min-h-0 max-sm:rounded-none max-sm:border-0">
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface @3xl:block">
        {history}
      </aside>
      {historyOpen ? (
        <div className="absolute inset-0 z-20 flex @3xl:hidden">
          <div className="w-72 max-w-[85%] border-r border-line bg-surface">{history}</div>
          <button
            type="button"
            aria-label="Close chat history"
            onClick={() => setHistoryOpen(false)}
            className="flex-1 bg-black/30"
          />
        </div>
      ) : null}

      <section aria-label="Advance AI" className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center gap-2 border-b border-line bg-surface px-4 py-2.5">
          <span className="@3xl:hidden">
            <IconButton
              label="Chat history"
              aria-expanded={historyOpen}
              onClick={() => setHistoryOpen((open) => !open)}
            >
              {historyOpen ? <FiX className="size-4" /> : <FiSidebar className="size-4" />}
            </IconButton>
          </span>
          <AssistantMark />
          <h1 className="m-0 min-w-0 flex-1 truncate text-base font-semibold text-gray-900">
            Advance AI
          </h1>
          <AssistantSettingsButton ref={settingsRef} isSuperAdmin={isSuperAdmin} />
        </header>
        {settings?.source === "none" ? (
          <Alert
            tone="warning"
            className="m-3 mb-0 shrink-0"
            action={
              <Button size="sm" onClick={() => settingsRef.current?.open("key")}>
                Add API key
              </Button>
            }
          >
            Add a Gemini API key to start using Advance AI.
          </Alert>
        ) : null}
        <AssistantChatBody
          chat={chat}
          inputRef={inputRef}
          nickname={personal?.preferences.nickname}
          starters={personal?.preferences.starters}
          enterSends={personal?.preferences.enterSends}
          onNavigate={(path) => navigate(path)}
        />
      </section>
    </div>
  );
};

export default AdvanceAiPage;
