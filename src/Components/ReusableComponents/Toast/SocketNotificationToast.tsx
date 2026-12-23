import socket from "@/utils/socket";
import { useContext, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { FiX } from "react-icons/fi";
import order_audio from "@/images/bongoboti_new_order_voice.wav";
import { ContextDataType, DataContext } from "@/Context/DataProvider";

export default function SocketNotificationToast() {
  const { userDetails }: ContextDataType = useContext(DataContext);
  if (userDetails?.role === "content-manager") return null; // Only show to super-admins
  const shownMessagesRef = useRef<Set<string>>(new Set());
  const handlerRef = useRef<any>(null);

  useEffect(() => {
    if (handlerRef.current) {
      socket.off("receiveNotification", handlerRef.current);
    }

    const handleNotification = (data: any) => {
      const serialized = JSON.stringify(data);
      if (shownMessagesRef.current.has(serialized)) return;
      shownMessagesRef.current.add(serialized);

      toast.custom((t) => (
        <div
          role="status"
          className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg bg-white p-3 pl-4 shadow-popover transition-opacity duration-150 ${
            t.visible ? "opacity-100" : "opacity-0"
          }`}
        >
          {data?.title.includes("New Order Placed") && (
            <audio src={order_audio} autoPlay style={{ display: "none" }} />
          )}
          <span
            aria-hidden
            className="mt-1.5 size-2 shrink-0 rounded-full bg-emerald-500"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-900">
              {data?.title || "New notification"}
            </p>
            <p className="mt-0.5 text-sm text-gray-600">
              {data?.message?.replace(/<\/?strong>/g, "") ||
                "You've received a new message from the server."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => toast.dismiss(t.id)}
            className="flex size-7 shrink-0 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <FiX aria-hidden className="size-4" />
          </button>
        </div>
      ));

      setTimeout(() => {
        shownMessagesRef.current.delete(serialized);
      }, 1000);
    };

    handlerRef.current = handleNotification;
    socket.on("receiveNotification", handleNotification);

    return () => {
      socket.off("receiveNotification", handleNotification);
    };
  }, []);

  return null;
}
