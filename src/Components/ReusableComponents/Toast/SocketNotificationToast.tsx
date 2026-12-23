import { IconButton } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import order_audio from "@/images/bongoboti_new_order_voice.wav";
import socket from "@/utils/socket";
import { useContext, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { FiX } from "react-icons/fi";

interface NotificationPayload {
  title?: string;
  message?: string;
}

/** Shows live notifications to everyone but content managers. */
export default function SocketNotificationToast() {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const isMuted = userDetails?.role === "content-manager";
  const shownMessagesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (isMuted) return;
    const shownMessages = shownMessagesRef.current;

    const handleNotification = (data?: NotificationPayload) => {
      const serialized = JSON.stringify(data);
      if (shownMessages.has(serialized)) return;
      shownMessages.add(serialized);

      toast.custom((t) => (
        <div
          role="status"
          className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg bg-surface p-3 pl-4 shadow-popover transition-opacity duration-150 ${
            t.visible ? "opacity-100" : "opacity-0"
          }`}
        >
          {data?.title?.includes("New Order Placed") ? (
            <audio src={order_audio} autoPlay className="hidden" />
          ) : null}
          <span
            aria-hidden
            className="mt-1.5 size-2 shrink-0 rounded-full bg-emerald-500"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-900">
              {data?.title || "New notification"}
            </p>
            <p className="mt-0.5 text-sm break-words text-gray-600">
              {data?.message?.replace(/<\/?strong>/g, "") ||
                "You've received a new message from the server."}
            </p>
          </div>
          <IconButton
            label="Dismiss notification"
            onClick={() => toast.dismiss(t.id)}
          >
            <FiX aria-hidden className="size-4" />
          </IconButton>
        </div>
      ));

      setTimeout(() => {
        shownMessages.delete(serialized);
      }, 1000);
    };

    socket.on("receiveNotification", handleNotification);
    return () => {
      socket.off("receiveNotification", handleNotification);
    };
  }, [isMuted]);

  return null;
}
