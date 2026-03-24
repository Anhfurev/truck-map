import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import type { Vehicle } from "@/lib/types";

// Socket.IO expects an http(s) origin; it will upgrade to wss automatically.
const SOCKET_URL = "https://ai-tos.mn";

export function useGpsSocket(onLatestPosition: (data: Vehicle[]) => void) {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      // Allow polling fallback if websocket upgrade is blocked.
      transports: ["polling", "websocket"],
    });
    socketRef.current = socket;

    socket.on("connect_error", (err) => {
      // Surface useful info during integration; safe no-op for UI.
      console.error("GPS socket connect_error", err?.message ?? err);
    });

    function handleLatestPosition(data: Vehicle[]) {
      onLatestPosition(data);
    }

    socket.off("gps-latest-position", handleLatestPosition);
    socket.on("gps-latest-position", handleLatestPosition);

    return () => {
      socket.off("gps-latest-position", handleLatestPosition);
      socket.disconnect();
    };
  }, [onLatestPosition]);
}
