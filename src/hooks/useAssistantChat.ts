import {
  changedShopData,
  describeAssistantError,
  type AssistantErrorInfo,
  splitAttachedKeys,
  type ToolCallInfo,
} from "@/Components/Assistant/assistantHelpers";
import {
  answerAssistantAction,
  getAssistantSession,
  sendAssistantMessage,
  type AssistantActionCard,
  type AssistantCard,
  type AssistantProductCard,
} from "@/services/assistantServices";
import { defaultQueryClient } from "@/services/util";
import { useCallback, useEffect, useRef, useState } from "react";

/** One bubble in the chat. Replies and sent messages share this shape. */
export interface ChatEntry {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** Products shown as cards under the reply. */
  products?: AssistantProductCard[];
  /** Orders, customers, sales, ... shown as cards under the reply. */
  cards?: AssistantCard[];
  /** A change waiting for (or answered with) the admin's Yes/No. */
  action?: AssistantActionCard;
  toolCalls?: ToolCallInfo[];
  /** How many photos were attached (from a stored message). */
  imageCount?: number;
  /** Local thumbnails of photos sent in this session (object URLs). */
  previews?: string[];
  /** Storage keys, kept so a safe retry (429) can re-send them. */
  imageKeys?: string[];
  /** Set on a user message whose send failed. */
  failed?: AssistantErrorInfo;
}

export interface UseAssistantChat {
  messages: ChatEntry[];
  /** True while a reply is awaited. */
  sending: boolean;
  /** True while the stored conversation is being fetched. */
  loading: boolean;
  /** Set when the stored conversation could not be fetched. */
  loadError: string | null;
  send: (message: string, imageKeys?: string[], previews?: string[]) => Promise<void>;
  retry: (id: string) => Promise<void>;
  /** Drops a failed message and returns its text, so the caller can put it back in the input. */
  discard: (id: string) => string;
  /** Empties the list on this screen only (the server was already changed). */
  reset: () => void;
  /**
   * Replaces the list with the stored conversation. Skipped while a reply is
   * pending, and (unless `force`) while a failed message is on screen.
   * Resolves to the stored list, or null when it did not load.
   */
  loadSession: (force?: boolean) => Promise<ChatEntry[] | null>;
  /**
   * The admin's Yes/No on a reply's confirm card. Resolves once the card
   * shows the outcome; throws when the answer could not be sent (the card
   * stays open to try again).
   */
  answerAction: (entryId: string, decision: "yes" | "no") => Promise<void>;
  /**
   * For a send whose outcome is unknown: reloads the stored conversation so
   * the admin can see whether the message was stored and answered. Resolves
   * to the message text when it was NOT stored (so it can go back in the
   * input), or "" otherwise.
   */
  refresh: (id: string) => Promise<string>;
}

let counter = 0;
const nextId = () => `a${Date.now().toString(36)}${(counter++).toString(36)}`;

const revoke = (entries: ChatEntry[]) => {
  for (const entry of entries) {
    for (const url of entry.previews ?? []) URL.revokeObjectURL(url);
  }
};

const cardsOf = (value: unknown): AssistantProductCard[] | undefined => {
  if (!Array.isArray(value)) return undefined;
  const cards = value.filter(
    (c): c is AssistantProductCard =>
      !!c && typeof c.id === "string" && typeof c.name === "string",
  );
  return cards.length ? cards.slice(0, 8) : undefined;
};

/** What each kind must carry for its card to render. */
const isDataCard = (value: unknown): value is AssistantCard => {
  const card = value as Partial<Record<string, unknown>> | null;
  const part = (key: string) => (card?.[key] ?? {}) as Record<string, unknown>;
  switch (card?.kind) {
    case "orders":
    case "customers":
    case "statuses":
    case "best_sellers":
    case "carts":
    case "coupons":
      return Array.isArray(card.items) && card.items.length > 0;
    case "order":
      return Array.isArray(part("order").lines) && Array.isArray(part("order").timeline);
    case "customer":
      return !!part("customer").id && Array.isArray(card.recent) && Array.isArray(card.favourites);
    case "sales":
      return Array.isArray(card.figures) && Array.isArray(card.trend);
    default:
      return false;
  }
};

const ACTION_STATUSES = new Set(["pending", "done", "declined", "failed", "expired"]);

const actionOf = (value: unknown): AssistantActionCard | undefined => {
  const card = value as Partial<AssistantActionCard> | null;
  if (
    !card ||
    typeof card.id !== "string" ||
    typeof card.title !== "string" ||
    !Array.isArray(card.fields) ||
    !ACTION_STATUSES.has(String(card.status))
  ) {
    return undefined;
  }
  return card as AssistantActionCard;
};

/** A staged write is not a change yet, so its call does not count as one. */
const withoutStaged = (toolCalls: ToolCallInfo[] | undefined, action?: AssistantActionCard) =>
  action && Array.isArray(toolCalls) ? toolCalls.filter((c) => c?.name !== action.tool) : toolCalls;

const dataCardsOf = (value: unknown): AssistantCard[] | undefined => {
  const cards = Array.isArray(value) ? value.filter(isDataCard) : [];
  return cards.length ? cards : undefined;
};

/** The live chat's state. The stored conversation lives on the server. */
export const useAssistantChat = (): UseAssistantChat => {
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const messagesRef = useRef<ChatEntry[]>([]);
  messagesRef.current = messages;
  const sendingRef = useRef(false);
  const mountedRef = useRef(true);
  // Bumped by clear() so a reply that arrives afterwards is ignored.
  const generationRef = useRef(0);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      revoke(messagesRef.current);
    };
  }, []);

  const loadSession = useCallback(async (force = false): Promise<ChatEntry[] | null> => {
    // Do not replace a conversation that is mid-send, or hide a failed
    // message (it only exists on this device) unless the caller forces it.
    if (sendingRef.current) return null;
    if (!force && messagesRef.current.some((m) => m.failed)) return null;
    const generation = generationRef.current;
    setLoading(true);
    setLoadError(null);
    try {
      const session = await getAssistantSession();
      if (
        !mountedRef.current ||
        generation !== generationRef.current ||
        sendingRef.current
      ) {
        return null;
      }
      const stored: ChatEntry[] = (Array.isArray(session?.messages) ? session.messages : [])
        .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string")
        .map((m) => {
          if (m.role === "user") {
            const { text, imageCount } = splitAttachedKeys(m.content);
            return {
              id: nextId(),
              role: "user" as const,
              content: text,
              ...(imageCount ? { imageCount } : {}),
            };
          }
          const products = cardsOf(m.products);
          const cards = dataCardsOf(m.cards);
          const action = actionOf(m.action);
          return {
            id: nextId(),
            role: "assistant" as const,
            content: m.content,
            ...(products ? { products } : {}),
            ...(cards ? { cards } : {}),
            ...(action ? { action } : {}),
          };
        });
      revoke(messagesRef.current);
      setMessages(stored);
      return stored;
    } catch (error) {
      if (mountedRef.current) setLoadError(describeAssistantError(error).message);
      return null;
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  const refresh = useCallback(
    async (id: string): Promise<string> => {
      const entry = messagesRef.current.find((m) => m.id === id);
      if (!entry) return "";
      const stored = await loadSession(true);
      // Not loaded: the failed message stays on screen with its options.
      if (!stored) return "";
      const lastUser = [...stored].reverse().find((m) => m.role === "user");
      return lastUser && lastUser.content === entry.content ? "" : entry.content;
    },
    [loadSession],
  );

  const deliver = useCallback(
    async (entryId: string, text: string, imageKeys: string[]) => {
      const generation = generationRef.current;
      sendingRef.current = true;
      setSending(true);
      setMessages((prev) =>
        prev.map((m) => (m.id === entryId ? { ...m, failed: undefined } : m)),
      );
      try {
        const response = await sendAssistantMessage(text, imageKeys);
        // The assistant changed shop data (e.g. confirmed an order): refetch what
        // is on screen so the page behind the panel does not need a manual refresh.
        // Done before the stale-turn guard: the data changed even if the panel closed.
        const action = actionOf(response?.action);
        if (changedShopData(withoutStaged(response?.toolCalls, action))) {
          void defaultQueryClient.invalidateQueries();
        }
        if (!mountedRef.current || generation !== generationRef.current) return;
        const cards = dataCardsOf(response?.cards);
        const reply: ChatEntry = {
          id: nextId(),
          role: "assistant",
          content:
            typeof response?.reply === "string" && response.reply !== ""
              ? response.reply
              : "…",
          ...(cardsOf(response?.products) ? { products: cardsOf(response?.products) } : {}),
          ...(cards ? { cards } : {}),
          ...(action ? { action } : {}),
          toolCalls: withoutStaged(Array.isArray(response?.toolCalls) ? response.toolCalls : [], action) ?? [],
        };
        setMessages((prev) => [...prev, reply]);
      } catch (error) {
        if (!mountedRef.current || generation !== generationRef.current) return;
        const info = describeAssistantError(error);
        setMessages((prev) =>
          prev.map((m) => (m.id === entryId ? { ...m, failed: info } : m)),
        );
      } finally {
        if (generation === generationRef.current) {
          sendingRef.current = false;
          if (mountedRef.current) setSending(false);
        }
      }
    },
    [],
  );

  const send = useCallback(
    async (message: string, imageKeys: string[] = [], previews: string[] = []) => {
      if (sendingRef.current) return;
      const text = message.trim();
      if (!text) return;
      const entry: ChatEntry = {
        id: nextId(),
        role: "user",
        content: text,
        ...(imageKeys.length ? { imageKeys } : {}),
        ...(previews.length ? { previews } : {}),
      };
      setMessages((prev) => [...prev, entry]);
      await deliver(entry.id, text, imageKeys);
    },
    [deliver],
  );

  const retry = useCallback(
    async (id: string) => {
      if (sendingRef.current) return;
      const entry = messagesRef.current.find((m) => m.id === id);
      // Only a rejected-before-any-work failure (429) may be re-sent. After an
      // unknown outcome a re-send could repeat a write.
      if (!entry || entry.failed?.retry !== "safe") return;
      await deliver(entry.id, entry.content, entry.imageKeys ?? []);
    },
    [deliver],
  );

  const discard = useCallback((id: string): string => {
    const entry = messagesRef.current.find((m) => m.id === id);
    if (!entry) return "";
    revoke([entry]);
    setMessages((prev) => prev.filter((m) => m.id !== id));
    return entry.content;
  }, []);

  const answerAction = useCallback(
    async (entryId: string, decision: "yes" | "no") => {
      const entry = messagesRef.current.find((m) => m.id === entryId);
      const action = entry?.action;
      if (!action || action.status !== "pending") return;
      const generation = generationRef.current;
      let outcome: { status: AssistantActionCard["status"]; reply?: string; adminPath?: string };
      try {
        const answer = await answerAssistantAction(action.id, decision);
        outcome = { status: answer.status, reply: answer.reply, adminPath: answer.adminPath };
      } catch (error) {
        // Already answered or expired: the server says what it is now.
        const response = (error as { response?: { status?: number; data?: { status?: string; message?: string } } })
          ?.response;
        const body = response?.data;
        if (response?.status === 409 && body && ACTION_STATUSES.has(String(body.status))) {
          outcome = { status: body.status as AssistantActionCard["status"], reply: body.message };
        } else {
          throw error;
        }
      }
      if (outcome.status === "done") void defaultQueryClient.invalidateQueries();
      if (!mountedRef.current || generation !== generationRef.current) return;
      setMessages((prev) => {
        const next = prev.map((m) =>
          m.id === entryId && m.action
            ? {
                ...m,
                action: {
                  ...m.action,
                  status: outcome.status,
                  ...(outcome.adminPath ? { adminPath: outcome.adminPath } : {}),
                },
              }
            : m,
        );
        return outcome.reply
          ? [...next, { id: nextId(), role: "assistant" as const, content: outcome.reply }]
          : next;
      });
    },
    [],
  );

  const reset = useCallback(() => {
    if (!mountedRef.current) return;
    generationRef.current += 1;
    sendingRef.current = false;
    revoke(messagesRef.current);
    setMessages([]);
    setSending(false);
    setLoadError(null);
  }, []);

  return { messages, sending, loading, loadError, send, retry, discard, reset, loadSession, refresh, answerAction };
};

export default useAssistantChat;
