import socket from "@/utils/socket";
import { useContext, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { ImCross } from "react-icons/im";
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
          className={`${
            t.visible ? "animate-enter" : "animate-leave"
          } pointer-events-auto flex w-full max-w-md rounded-lg border border-green-500 bg-green-100 shadow-lg ring-1 ring-black ring-opacity-5`}
        >
          {data?.title.includes("New Order Placed") && (
            <audio src={order_audio} autoPlay style={{ display: "none" }} />
          )}
          <div className="flex w-0 flex-1 items-start p-4">
            <div className="ml-3 flex-1">
              <p className="text-sm font-semibold text-green-800">
                {data?.title || "New Notification"}
              </p>
              <p className="mt-1 text-sm text-green-700">
                {data?.message?.replace(/<\/?strong>/g, "") ||
                  "You've received a new message from the server."}
              </p>
            </div>
          </div>
          <div className="flex border-l border-green-300">
            <button
              onClick={() => toast.dismiss(t.id)}
              className="flex w-full items-center justify-center rounded-r-lg px-4 text-sm font-medium text-green-700 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <ImCross />
            </button>
          </div>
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
