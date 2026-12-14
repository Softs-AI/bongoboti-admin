import {
  RealtimeTrafficResult,
  SystemHealthResult,
} from "@/Types/systemHealthTypes";
import socket from "@/utils/socket";
import { useEffect, useRef, useState } from "react";

/**
 * Subscribes this dashboard to the server's system-health room and keeps the
 * latest snapshots in state. The server only computes metrics while at least
 * one dashboard is subscribed, so unsubscribing on unmount matters.
 */
export const useSystemHealthSocket = (paused: boolean) => {
  const [health, setHealth] = useState<SystemHealthResult>();
  const [visitorTraffic, setVisitorTraffic] = useState<RealtimeTrafficResult>();
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [lastMessageAt, setLastMessageAt] = useState<number>();
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const subscribe = () => {
      setIsConnected(true);
      socket.emit("system-health:subscribe");
    };

    const handleHealth = (payload: SystemHealthResult) => {
      if (pausedRef.current || !payload) return;
      setHealth(payload);
      setLastMessageAt(Date.now());
    };

    const handleVisitors = (payload: RealtimeTrafficResult) => {
      if (pausedRef.current || !payload) return;
      setVisitorTraffic(payload);
    };

    const handleDisconnect = () => setIsConnected(false);

    if (socket.connected) subscribe();
    socket.on("connect", subscribe);
    socket.on("disconnect", handleDisconnect);
    socket.on("systemHealth", handleHealth);
    socket.on("realtimeTraffic", handleVisitors);

    return () => {
      socket.emit("system-health:unsubscribe");
      socket.off("connect", subscribe);
      socket.off("disconnect", handleDisconnect);
      socket.off("systemHealth", handleHealth);
      socket.off("realtimeTraffic", handleVisitors);
    };
  }, []);

  return { health, visitorTraffic, isConnected, lastMessageAt };
};
