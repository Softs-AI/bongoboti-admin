import { formatDay } from "@/Components/ui/format";
import { AWS_IMAGE_URL } from "@/environment/environment";
import { MESSENGER_KEY } from "@/services/messengerServices";
import { MessengerConversation } from "@/Types/messengerTypes";
import socket from "@/utils/socket";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

/** Meta shares names only with Advanced Access, so the id tells customers apart. */
export const customerName = (conversation: Pick<MessengerConversation, "name" | "psid">) =>
  conversation.name || `Messenger customer ${conversation.psid.slice(-4)}`;

/** Full address of a picture that may be saved as a storage key. */
export const imageUrl = (key: string) =>
  key.startsWith("http") ? key : `${AWS_IMAGE_URL}/${key.replace(/^\/+/, "")}`;

/** "Today", "Yesterday", then the date. */
export const dayOf = (iso: string) => {
  const date = new Date(iso);
  const daysAgo = (days: number) => {
    const day = new Date();
    day.setDate(day.getDate() - days);
    return day.toDateString();
  };
  if (date.toDateString() === daysAgo(0)) return "Today";
  if (date.toDateString() === daysAgo(1)) return "Yesterday";
  return formatDay(iso);
};

export const messageElementId = (id: string) => `message-${id}`;

/** Brings a message into view and lets it blink once, so the eye finds it. */
export const showMessage = (id: string) => {
  const element = document.getElementById(messageElementId(id));
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  element?.animate([{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 700, delay: calm ? 0 : 300 });
};

/** The socket only says that something changed; the data comes from the API. */
export const useMessengerRefresh = () => {
  const queryClient = useQueryClient();
  useEffect(() => {
    const refresh = () => void queryClient.invalidateQueries({ queryKey: [MESSENGER_KEY] });
    socket.on("messenger:changed", refresh);
    return () => {
      socket.off("messenger:changed", refresh);
    };
  }, [queryClient]);
};

export const formatDuration = (seconds: number) => {
  if (seconds < 90) return `${Math.round(seconds)} sec`;
  if (seconds < 90 * 60) return `${Math.round(seconds / 60)} min`;
  return `${Number((seconds / 3600).toFixed(1))} hours`;
};
