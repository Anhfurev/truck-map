"use client";

import { useEffect, useState } from "react";
import useSWR from "swr";
import { io } from "socket.io-client";
import {
  SOCKET_DEBUG_ALL_EVENTS,
  SOCKET_EVENT_NAMES,
  SOCKET_PATH,
  SOCKET_SUBSCRIBE_EVENT,
  SOCKET_SUBSCRIBE_PAYLOAD,
  SOCKET_URL,
} from "@/lib/config";
import type { Vehicle } from "@/lib/types";
import { extractArrayData } from "@/lib/utils";

const fetcher = async (url: string): Promise<Vehicle[]> => {
  const token =
    typeof window === "undefined" ? null : localStorage.getItem("token");
  const response = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    return [];
  }

  return extractArrayData<Vehicle>(payload);
};

const toNumber = (v: any) => (Number.isFinite(Number(v)) ? Number(v) : 0);

const normalize = (raw: any): Vehicle | null => {
  if (!raw) return null;

  const id = raw.id || raw.deviceId || raw.gpsTrackingId;
  const timestamp = raw.lastUpdate || raw.timestamp;

  if (!id || !timestamp) return null;

  return {
    id,
    plateNumber: raw.plateNumber || raw.carNumber || id,
    driverName: raw.driverName || raw.carNumber || id,
    driverPhone: raw.driverPhone || "",
    contractCompany: raw.contractCompany || "",
    vehicleType: raw.vehicleType || "truck",
    mileage: toNumber(raw.mileage),
    speed: toNumber(raw.speed),
    latitude: toNumber(raw.latitude),
    longitude: toNumber(raw.longitude),
    lastUpdate: timestamp,
    status:
      raw.status ||
      (Date.now() - new Date(timestamp).getTime() < 5 * 60 * 1000
        ? "online"
        : "offline"),
  };
};

const normalizeSocketPayload = (payload: unknown): Vehicle[] => {
  const items = Array.isArray(payload) ? payload : [payload];

  return items
    .map((item) => normalize(item))
    .filter((item): item is Vehicle => item !== null);
};

const mergeVehicles = (previous: Vehicle[], incoming: Vehicle[]): Vehicle[] => {
  const map = new Map(previous.map((vehicle) => [vehicle.id, vehicle]));

  incoming.forEach((vehicle) => {
    map.set(vehicle.id, vehicle);
  });

  return Array.from(map.values());
};

export function useVehicles(
  refreshIntervalMs: number = 5000,
  enabled: boolean = true,
) {
  const { data, mutate, isValidating } = useSWR<Vehicle[]>(
    enabled ? "/api/gps/data/latest" : null,
    fetcher,
    {
      refreshInterval: refreshIntervalMs,
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      refreshWhenHidden: false,
      dedupingInterval: 2000,
    },
  );

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    if (!enabled) {
      setVehicles([]);
      return;
    }

    setVehicles(extractArrayData<Vehicle>(data));
  }, [data, enabled]);

  useEffect(() => {
    if (!enabled) return;

    console.info("[gps-socket] opening connection", {
      url: SOCKET_URL,
      path: SOCKET_PATH,
      transports: ["polling", "websocket"],
      withCredentials: false,
      origin: typeof window === "undefined" ? "server" : window.location.origin,
    });

    const socket = io(SOCKET_URL, {
      path: SOCKET_PATH,
      transports: ["polling", "websocket"],
      withCredentials: false,
    });

    socket.on("connect", () => {
      console.info("[gps-socket] connected", {
        id: socket.id,
        connected: socket.connected,
        url: SOCKET_URL,
        path: SOCKET_PATH,
      });

      if (SOCKET_SUBSCRIBE_EVENT) {
        socket.emit(SOCKET_SUBSCRIBE_EVENT, SOCKET_SUBSCRIBE_PAYLOAD);
        console.info("[gps-socket] subscribe emitted", {
          event: SOCKET_SUBSCRIBE_EVENT,
          payload: SOCKET_SUBSCRIBE_PAYLOAD,
        });
      }
    });

    socket.io.on("reconnect_attempt", (attempt) => {
      console.warn("[gps-socket] reconnect_attempt", { attempt });
    });

    socket.io.on("error", (error) => {
      console.error("[gps-socket] manager_error", error);
    });

    socket.on("connect_error", (error) => {
      console.error("[gps-socket] connect_error", {
        message: error?.message,
        description: (error as any)?.description,
        context: (error as any)?.context,
        type: (error as any)?.type,
        data: (error as any)?.data,
      });
    });

    const handleLatestPosition = (payload: unknown) => {
      const incoming = normalizeSocketPayload(payload);
      if (incoming.length === 0) return;

      setVehicles((prev) => mergeVehicles(prev, incoming));
    };

    const handleAnyEvent = (eventName: string, ...args: unknown[]) => {
      console.info("[gps-socket] event", {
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
      console.info("[gps-socket] disconnecting", {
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
  }, [enabled]);

  return { vehicles, setVehicles, isValidating, mutate };
}
