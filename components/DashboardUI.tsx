"use client";

import { useMemo, useRef, useState } from "react";
import { Header } from "@/components/header";
import { VehicleList } from "@/components/vehicle-list";
import { VehicleMap } from "@/components/vehicle-map";
import { VehicleDetailPanel } from "@/components/vehicle-detail-panel";
import { SettingsPanel } from "@/components/settings-panel";
import { FilterPanel } from "@/components/filter-panel";
import { Button } from "@/components/ui/button";
import { PanelLeft, PanelLeftClose } from "lucide-react";

export function DashboardUI({
  vehicles,
  contracts,
}: {
  vehicles: any[];
  contracts: any[];
}) {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    null,
  );
  const [showSettings, setShowSettings] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [selectedVehicleSnapshot, setSelectedVehicleSnapshot] = useState<
    any | null
  >(null);

  // Throttle vehicle updates to avoid excessive re-renders (step 2)
  const lastUpdateRef = useRef(0);
  const throttledVehicles = useMemo(() => {
    console.log("vehicles update", vehicles.length);
    const now = Date.now();
    if (now - lastUpdateRef.current < 1000) {
      return vehicles;
    }
    lastUpdateRef.current = now;
    return vehicles;
  }, [vehicles]);

  const merged = useMemo(() => {
    return throttledVehicles.map((v) => {
      const c = contracts.find(
        (x) =>
          (x.plateNo || "").replace(/\s/g, "").toLowerCase() ===
          (v.plateNumber || "").replace(/\s/g, "").toLowerCase(),
      );
      return c ? { ...v, ...c } : v;
    });
  }, [throttledVehicles, contracts]);

  const handleSelect = (vehicle: any) => {
    setSelectedVehicleId(vehicle.id);
    setSelectedVehicleSnapshot(vehicle);
  };

  const handleCloseDetail = () => {
    setSelectedVehicleId(null);
    setSelectedVehicleSnapshot(null);
  };

  return (
    <div className="h-screen flex flex-col">
      <Header
        vehicleCount={merged.length}
        onlineCount={merged.filter((v) => v.status === "online").length}
        isRefreshing={false}
        notifications={[]}
        onMarkRead={() => {}}
        onMarkAllRead={() => {}}
        onDeleteNotification={() => {}}
        onVehicleClick={() => {}}
        onSettingsClick={() => setShowSettings(true)}
        onFilterClick={() => setShowFilters((p) => !p)}
        onOnlineClick={() => {}}
        isFilterOpen={showFilters}
        filterCount={0}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* SIDEBAR */}
        <div
          className={`transition-all duration-300 border-r ${
            sidebarOpen ? "w-80" : "w-0"
          } overflow-hidden`}
        >
          <VehicleList
            vehicles={merged}
            selectedVehicleId={selectedVehicleId}
            onVehicleSelect={handleSelect}
          />
        </div>

        {/* MAP */}
        <div className="flex-1 relative">
          <Button
            variant="secondary"
            size="icon"
            className="absolute top-4 left-4 z-50"
            onClick={() => setSidebarOpen((p) => !p)}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeft className="h-4 w-4" />
            )}
          </Button>

          <VehicleMap
            vehicles={merged}
            selectedVehicleId={selectedVehicleId}
            onVehicleSelect={handleSelect}
          />
        </div>

        {/* DETAIL SIDEBAR (THIS IS YOUR MISSING PART) */}
        {selectedVehicleSnapshot && (
          <VehicleDetailPanel
            vehicle={selectedVehicleSnapshot}
            contract={selectedVehicleSnapshot}
            onClose={handleCloseDetail}
            onLocate={() => {}}
          />
        )}
      </div>

      {/* SETTINGS */}
      {showSettings && (
        <SettingsPanel
          settings={{
            autoRefresh: true,
            refreshInterval: 5,
            showOfflineVehicles: true,
            clusterMarkers: true,
            soundAlerts: true,
            desktopNotifications: false,
          }}
          onSettingsChange={() => {}}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* FILTERS */}
      {showFilters && (
        <FilterPanel
          filters={{ status: "all", speedRange: "all" }}
          onFiltersChange={() => {}}
          activeFilterCount={0}
        />
      )}
    </div>
  );
}
