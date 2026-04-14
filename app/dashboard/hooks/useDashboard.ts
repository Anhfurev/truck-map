"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import type { Notification, Vehicle, VehicleFilter } from "@/lib/types";
import { useVehicles } from "@/hooks/useVehicles";
import { generateMockNotifications, getVehicles } from "@/lib/mock-vehicles";
import { USE_MOCK_DATA } from "@/lib/config";

const DASHBOARD_SETTINGS_STORAGE_KEY = "dashboard-settings";

const VehicleMapComponent = dynamic(
  () => import("@/components/vehicle-map").then((m) => m.VehicleMap),
  { ssr: false },
);

const DEFAULT_FILTERS: VehicleFilter = {
  status: "all",
  speedRange: "all",
};

const DEFAULT_SETTINGS = {
  autoRefresh: true,
  refreshInterval: 5,
  showOfflineVehicles: true,
  clusterMarkers: false,
  soundAlerts: false,
  desktopNotifications: false,
};

const MAX_NOTIFICATIONS = 50;

function extractAccessToken(payload: any): string | null {
  return (
    payload?.accessToken ||
    payload?.access ||
    payload?.data?.access_token ||
    null
  );
}

export function useDashboard() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Removed vehicles state; use vehicles from SWR directly
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [mockVehicles, setMockVehicles] = useState<Vehicle[]>([]);
  const [filters, setFilters] = useState<VehicleFilter>(DEFAULT_FILTERS);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [showDetailPanel, setShowDetailPanel] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    null,
  );
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  const [selectedContract, setSelectedContract] = useState<any>(null);

  const [settings, setSettings] = useState(() => {
    if (typeof window === "undefined") {
      return DEFAULT_SETTINGS;
    }

    try {
      const rawSettings = window.localStorage.getItem(
        DASHBOARD_SETTINGS_STORAGE_KEY,
      );
      if (!rawSettings) {
        return DEFAULT_SETTINGS;
      }

      return { ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) };
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const filterRef = useRef<HTMLDivElement>(null);
  const seenNotificationIdsRef = useRef<Set<string>>(new Set());
  const previousVehiclesRef = useRef<Map<string, Vehicle>>(new Map());

  useEffect(() => {
    if (typeof window === "undefined") return;

    window.localStorage.setItem(
      DASHBOARD_SETTINGS_STORAGE_KEY,
      JSON.stringify(settings),
    );
  }, [settings]);

  const pollIntervalMs = settings.autoRefresh
    ? settings.refreshInterval * 1000
    : 0;
  const { vehicles: liveVehicles, isValidating } = useVehicles(
    pollIntervalMs,
    !USE_MOCK_DATA && !isLoggingIn && !loginError,
  );

  useEffect(() => {
    if (USE_MOCK_DATA) {
      setMockVehicles(getVehicles());
      setNotifications(generateMockNotifications());
      setIsLoggingIn(false);
      setLoginError(null);

      if (!settings.autoRefresh) return;

      const intervalId = window.setInterval(() => {
        setMockVehicles(getVehicles());
      }, pollIntervalMs || 5000);

      return () => {
        window.clearInterval(intervalId);
      };
    }

    const token = localStorage.getItem("token");
    if (token) return setIsLoggingIn(false);

    (async () => {
      try {
        const res = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        });

        const data = await res.json().catch(() => null);
        const token = extractAccessToken(data);

        if (token) {
          localStorage.setItem("token", token);
          setIsLoggingIn(false);
          return;
        }

        setLoginError("Login failed");
        setIsLoggingIn(false);
      } catch (error) {
        setLoginError("Login failed");
        setIsLoggingIn(false);
      }
    })();
  }, [pollIntervalMs, settings.autoRefresh]);

  const vehicles: Vehicle[] = USE_MOCK_DATA ? mockVehicles : liveVehicles;

  useEffect(() => {
    if (!selectedVehicleId) return;

    const nextSelectedVehicle =
      vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? null;
    setSelectedVehicle(nextSelectedVehicle);
  }, [selectedVehicleId, vehicles]);

  useEffect(() => {
    if (!settings.desktopNotifications || typeof window === "undefined") {
      return;
    }

    if (!("Notification" in window)) {
      return;
    }

    if (Notification.permission === "default") {
      void Notification.requestPermission();
    }
  }, [settings.desktopNotifications]);

  const onlineCount = vehicles.filter((v) => v.status === "online").length;
  const displayedVehicles = vehicles.filter((vehicle) => {
    if (!settings.showOfflineVehicles && vehicle.status === "offline") {
      return false;
    }

    if (filters.status !== "all" && vehicle.status !== filters.status) {
      return false;
    }

    if (filters.speedRange === "stopped") {
      return vehicle.speed === 0;
    }

    if (filters.speedRange === "moving") {
      return vehicle.speed > 0 && vehicle.speed <= 60;
    }

    if (filters.speedRange === "fast") {
      return vehicle.speed > 60;
    }

    return true;
  });
  const activeFilterCount =
    Number(filters.status !== DEFAULT_FILTERS.status) +
    Number(filters.speedRange !== DEFAULT_FILTERS.speedRange);

  const onSelectVehicle = useCallback(
    (id: string) => {
      const v = vehicles.find((x) => x.id === id) ?? null;
      setSelectedVehicleId(id);
      setSelectedVehicle(v);
      setShowDetailPanel(true);
    },
    [vehicles],
  );

  const onLocateSelectedVehicle = useCallback(() => {
    if (!selectedVehicleId) return;

    const vehicle =
      vehicles.find((item) => item.id === selectedVehicleId) ?? null;
    if (!vehicle) return;

    setSelectedVehicle(vehicle);
    setShowDetailPanel(true);
  }, [selectedVehicleId, vehicles]);

  const onMarkRead = useCallback((id: string) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification,
      ),
    );
  }, []);

  const onMarkAllRead = useCallback(() => {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, read: true })),
    );
  }, []);

  const onDeleteNotification = useCallback((id: string) => {
    setNotifications((current) =>
      current.filter((notification) => notification.id !== id),
    );
    seenNotificationIdsRef.current.delete(id);
  }, []);

  const onNotificationVehicleClick = useCallback(
    (vehicleId: string) => {
      const vehicle = vehicles.find((item) => item.id === vehicleId) ?? null;
      if (!vehicle) return;

      setNotifications((current) =>
        current.map((notification) =>
          notification.vehicleId === vehicleId
            ? { ...notification, read: true }
            : notification,
        ),
      );
      setFilters(DEFAULT_FILTERS);
      setSelectedVehicleId(vehicleId);
      setSelectedVehicle(vehicle);
      setShowDetailPanel(true);
      setSidebarOpen(true);
    },
    [vehicles],
  );

  const onShowOnline = useCallback(() => {
    setFilters((current) => ({
      ...current,
      status: current.status === "online" ? "all" : "online",
    }));
  }, []);

  useEffect(() => {
    if (vehicles.length === 0) {
      previousVehiclesRef.current.clear();
      return;
    }

    const previousVehicles = previousVehiclesRef.current;
    const generatedNotifications: Notification[] = [];

    vehicles.forEach((vehicle) => {
      const previousVehicle = previousVehicles.get(vehicle.id);
      if (!previousVehicle) {
        return;
      }

      if (previousVehicle.status === "online" && vehicle.status === "offline") {
        generatedNotifications.push({
          id: `notif-${vehicle.id}-offline-${vehicle.lastUpdate}`,
          type: "warning",
          title: "Тээвэр офлайн боллоо",
          message: `${vehicle.plateNumber} холболт тасарлаа. Сүүлийн жолооч: ${vehicle.driverName}`,
          vehicleId: vehicle.id,
          timestamp: vehicle.lastUpdate,
          read: false,
        });
      }

      if (previousVehicle.status === "offline" && vehicle.status === "online") {
        generatedNotifications.push({
          id: `notif-${vehicle.id}-online-${vehicle.lastUpdate}`,
          type: "info",
          title: "Тээвэр дахин онлайн боллоо",
          message: `${vehicle.plateNumber} дахин холбогдлоо. Одоогийн хурд ${vehicle.speed} км/ц`,
          vehicleId: vehicle.id,
          timestamp: vehicle.lastUpdate,
          read: false,
        });
      }

      if (previousVehicle.speed <= 80 && vehicle.speed > 80) {
        generatedNotifications.push({
          id: `notif-${vehicle.id}-speed-${vehicle.lastUpdate}`,
          type: "alert",
          title: "Хурдны анхааруулга",
          message: `${vehicle.plateNumber} өндөр хурдтай явж байна (${vehicle.speed} км/ц).`,
          vehicleId: vehicle.id,
          timestamp: vehicle.lastUpdate,
          read: false,
        });
      }
    });

    if (generatedNotifications.length > 0) {
      setNotifications((current) => {
        const existingIds = new Set(
          current.map((notification) => notification.id),
        );
        const nextNotifications = generatedNotifications.filter(
          (notification) => !existingIds.has(notification.id),
        );

        if (nextNotifications.length === 0) {
          return current;
        }

        return [...nextNotifications.reverse(), ...current].slice(
          0,
          MAX_NOTIFICATIONS,
        );
      });
    }

    previousVehiclesRef.current = new Map(
      vehicles.map((vehicle) => [vehicle.id, vehicle]),
    );
  }, [vehicles]);

  useEffect(() => {
    const unreadNotifications = notifications.filter(
      (notification) => !notification.read,
    );

    if (seenNotificationIdsRef.current.size === 0) {
      notifications.forEach((notification) => {
        seenNotificationIdsRef.current.add(notification.id);
      });
      return;
    }

    const newUnreadNotifications = unreadNotifications.filter(
      (notification) => !seenNotificationIdsRef.current.has(notification.id),
    );

    if (newUnreadNotifications.length === 0) {
      notifications.forEach((notification) => {
        seenNotificationIdsRef.current.add(notification.id);
      });
      return;
    }

    if (
      settings.desktopNotifications &&
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      newUnreadNotifications.forEach((notification) => {
        const browserNotification = new Notification(notification.title, {
          body: notification.message,
          tag: notification.id,
        });

        browserNotification.onclick = () => {
          if (notification.vehicleId) {
            onNotificationVehicleClick(notification.vehicleId);
          }
          window.focus();
          browserNotification.close();
        };
      });
    }

    if (settings.soundAlerts && typeof window !== "undefined") {
      const audioContext = new window.AudioContext();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.04,
        audioContext.currentTime + 0.01,
      );
      gainNode.gain.exponentialRampToValueAtTime(
        0.0001,
        audioContext.currentTime + 0.2,
      );

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.2);
      void audioContext.close().catch(() => undefined);
    }

    notifications.forEach((notification) => {
      seenNotificationIdsRef.current.add(notification.id);
    });
  }, [
    notifications,
    onNotificationVehicleClick,
    settings.desktopNotifications,
    settings.soundAlerts,
  ]);

  return {
    state: {
      isLoggingIn,
      loginError,
      vehicles,
      notifications,
      filters,
      sidebarOpen,
      showFilters,
      showDetailPanel,
      showSettings,
      selectedVehicleId,
      selectedVehicle,
      selectedContract,
      isRefreshing: USE_MOCK_DATA ? isRefreshing : isRefreshing || isValidating,
      settings,
    },
    actions: {
      setFilters,
      setShowFilters,
      toggleSidebar: () => setSidebarOpen((p) => !p),
      onSelectVehicle,
      onLocateSelectedVehicle,
      closeDetail: () => setShowDetailPanel(false),
      onOpenSettings: () => setShowSettings(true),
      closeSettings: () => setShowSettings(false),
      setSettings,
      onMarkRead,
      onMarkAllRead,
      onDeleteNotification,
      onNotificationVehicleClick,
      onShowOnline,
    },
    computed: {
      vehicles,
      displayedVehicles,
      onlineCount,
      activeFilterCount,
    },
    refs: {
      filterRef,
      VehicleMapComponent,
    },
  };
}
