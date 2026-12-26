import { MESSENGER_KEY } from "@/services/messengerServices";
import { MessengerConversation } from "@/Types/messengerTypes";
import socket from "@/utils/socket";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

/** Meta shares names only with Advanced Access, so the id tells customers apart. */
export const customerName = (conversation: Pick<MessengerConversation, "name" | "psid">) =>
  conversation.name || `Messenger customer ${conversation.psid.slice(-4)}`;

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
