import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import {
  SOCKET_DEBUG_ALL_EVENTS,
  SOCKET_EVENT_NAMES,
  SOCKET_PATH,
  SOCKET_SUBSCRIBE_EVENT,
  SOCKET_SUBSCRIBE_PAYLOAD,
  SOCKET_URL,
} from "@/lib/config";
import type { Vehicle } from "@/lib/types";

export function useGpsSocket(onLatestPosition: (data: Vehicle[]) => void) {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    console.info("[gps-socket:shared] opening connection", {
      url: SOCKET_URL,
      path: SOCKET_PATH,
      transports: ["polling", "websocket"],
      withCredentials: false,
      origin: typeof window === "undefined" ? "server" : window.location.origin,
    });

    const socket = io(SOCKET_URL, {
      path: SOCKET_PATH,
      // Allow polling fallback if websocket upgrade is blocked.
      transports: ["polling", "websocket"],
      withCredentials: false,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      console.info("[gps-socket:shared] connected", {
        id: socket.id,
        connected: socket.connected,
        url: SOCKET_URL,
        path: SOCKET_PATH,
      });

      if (SOCKET_SUBSCRIBE_EVENT) {
        socket.emit(SOCKET_SUBSCRIBE_EVENT, SOCKET_SUBSCRIBE_PAYLOAD);
        console.info("[gps-socket:shared] subscribe emitted", {
          event: SOCKET_SUBSCRIBE_EVENT,
          payload: SOCKET_SUBSCRIBE_PAYLOAD,
        });
      }
    });

    socket.on("connect_error", (err) => {
      console.error("[gps-socket:shared] connect_error", {
        message: err?.message,
        description: (err as any)?.description,
        context: (err as any)?.context,
        type: (err as any)?.type,
        data: (err as any)?.data,
      });
    });

    function handleLatestPosition(data: Vehicle[]) {
      onLatestPosition(data);
    }

    const handleAnyEvent = (eventName: string, ...args: unknown[]) => {
      console.info("[gps-socket:shared] event", {
        eventName,
        argCount: args.length,
        payload: args[0] ?? null,
      });
    };

    if (SOCKET_DEBUG_ALL_EVENTS) {
      socket.onAny(handleAnyEvent);
    }

    SOCKET_EVENT_NAMES.forEach((eventName) => {
      socket.on(eventName, handleLatestPosition);
    });

    return () => {
      console.info("[gps-socket:shared] disconnecting", {
        id: socket.id,
        connected: socket.connected,
      });

      if (SOCKET_DEBUG_ALL_EVENTS) {
        socket.offAny(handleAnyEvent);
      }

      SOCKET_EVENT_NAMES.forEach((eventName) => {
        socket.off(eventName, handleLatestPosition);
      });

      socket.disconnect();
    };
  }, [onLatestPosition]);
}
