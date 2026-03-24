"use client";

import { useEffect, useState, useCallback } from "react";
import useSWR from "swr";
import { io } from "socket.io-client";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const toNumber = (v: any) => (Number.isFinite(Number(v)) ? Number(v) : 0);

const normalize = (raw: any) => {
  if (!raw) return null;

  const id = raw.deviceId || raw.gpsTrackingId;
  if (!id || !raw.timestamp) return null;

  return {
    id,
    plateNumber: raw.carNumber || id,
    driverName: raw.carNumber || id,
    driverPhone: "",
    contractCompany: "",
    vehicleType: "truck",
    mileage: 0,
    speed: toNumber(raw.speed),
    latitude: toNumber(raw.latitude),
    longitude: toNumber(raw.longitude),
    lastUpdate: raw.timestamp,
    status:
      Date.now() - new Date(raw.timestamp).getTime() < 5 * 60 * 1000
        ? "online"
        : "offline",
  };
};

export function useVehicles() {
  const { data, mutate, isValidating } = useSWR(
    "/api/gps/data/latest",
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 2000,
    },
  );

  const [vehicles, setVehicles] = useState<any[]>([]);

  useEffect(() => {
    if (Array.isArray(data)) setVehicles(data);
  }, [data]);

  useEffect(() => {
    const socket = io("https://ai-tos.mn", {
      transports: ["polling"],
      upgrade: false,
    });

    socket.on("gps-latest-position", (raw) => {
      const v = normalize(raw);
      if (!v) return;

      setVehicles((prev) => {
        // Use a Map for efficient updates (step 3)
        const map = new Map(prev.map((p) => [p.id, p]));
        map.set(v.id, v);
        return Array.from(map.values());
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return { vehicles, setVehicles, isValidating, mutate };
}
