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
  fcmToken && console.log("FCM token:", fcmToken);

  const registerDevice = async () => {
    if (fcmToken) {
      try {
        const res = await axios.post(`${BASE_URL_ADMIN}/fcm/register-device`, {
          fcmToken,
        });
        console.log(res);
      } catch (error) {
        console.log(error);
      }
    }
  };

  useEffect(() => {
    registerDevice();
  }, [fcmToken]);

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      const messaging = getMessaging(firebaseApp);
      const unsubscribe = onMessage(messaging, (payload) => {
        console.log("Foreground push notification received:", payload);
        toast.success(payload?.data?.body ?? "");
        queryClient.invalidateQueries(["getTodaysOrderSummeryApi"]);
      });
      return () => {
        unsubscribe(); // Unsubscribe from the onMessage event
      };
    }
  }, []);
  return <div></div>;
};

export default FirebaseSetup;
