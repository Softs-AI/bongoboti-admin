import { BASE_URL_ADMIN } from "@/environment/environment";
import useFcmToken from "@/hooks/useFcmToken";
import firebaseApp from "@/utils/firebase/firebase";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { getMessaging, onMessage } from "firebase/messaging";
import { useEffect } from "react";
import toast from "react-hot-toast";

const FirebaseSetup = () => {
  const queryClient = useQueryClient();
  const { fcmToken } = useFcmToken();

  useEffect(() => {
    if (!fcmToken) return;
    axios
      .post(`${BASE_URL_ADMIN}/fcm/register-device`, { fcmToken })
      .catch((error) => console.error("Push registration failed", error));
  }, [fcmToken]);

  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      const messaging = getMessaging(firebaseApp);
      const unsubscribe = onMessage(messaging, (payload) => {
        toast.success(payload?.data?.body ?? "");
        queryClient.invalidateQueries(["getTodaysOrderSummeryApi"]);
      });
      return () => {
        unsubscribe(); // Unsubscribe from the onMessage event
      };
    }
  }, [queryClient]);
  return <div></div>;
};

export default FirebaseSetup;
