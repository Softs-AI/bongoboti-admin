import { SOCKET_CONNECTION_URL } from "@/environment/environment";
import { io } from "socket.io-client";

const socket = io(SOCKET_CONNECTION_URL, {
  transports: ["websocket"], // ✅ Important: force real websocket
});

export default socket;
