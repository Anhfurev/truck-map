"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import useSWR from "swr";
import dynamic from "next/dynamic";
import { normalizeGps } from "../utils/normalizeGps";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useDashboard() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Dummy notification handlers (replace with real logic as needed)
  const onMarkRead = (id: string) => {};
  const onMarkAllRead = () => {};
  const onDeleteNotification = (id: string) => {};
  const onNotificationVehicleClick = (vehicleId: string) => {};
  const onShowOnline = () => {};
  const [isLoggingIn, setIsLoggingIn] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [vehicles, setVehicles] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [filters, setFilters] = useState({ status: "all", speedRange: "all" });

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [showDetailPanel, setShowDetailPanel] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    null,
  );
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  const [selectedContract, setSelectedContract] = useState<any>(null);

  const [settings, setSettings] = useState({
    autoRefresh: true,
    refreshInterval: 5,
    showOfflineVehicles: true,
    clusterMarkers: false,
    soundAlerts: false,
    desktopNotifications: false,
  });

  const filterRef = useRef<HTMLDivElement>(null);

  const VehicleMapComponent = dynamic(
    () => import("@/components/vehicle-map").then((m) => m.VehicleMap),
    { ssr: false },
  );

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) return setIsLoggingIn(false);

    (async () => {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "admin@set.mn",
          password: "SetAdmin123@",
        }),
      });

      const data = await res.json();
      const token = data?.data?.access_token;

      if (token) {
        localStorage.setItem("token", token);
        setIsLoggingIn(false);
      } else {
        setLoginError("Login failed");
      }
    })();
  }, []);

  const { data = [], mutate } = useSWR("/api/gps/data/latest", fetcher);

  useEffect(() => {
    setVehicles(data);
  }, [data]);

  const onlineCount = vehicles.filter((v) => v.status === "online").length;

  const displayedVehicles = vehicles;

  const onSelectVehicle = useCallback(
    (id: string) => {
      const v = vehicles.find((x) => x.id === id);
      setSelectedVehicleId(id);
      setSelectedVehicle(v);
      setShowDetailPanel(true);
    },
    [vehicles],
  );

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
      isRefreshing,
      settings,
    },
    actions: {
      setFilters,
      setShowFilters,
      toggleSidebar: () => setSidebarOpen((p) => !p),
      onSelectVehicle,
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
      activeFilterCount: 0,
    },
    refs: {
      filterRef,
      VehicleMapComponent,
    },
  };
}
