"use client";

import { Header } from "@/components/header";
import { VehicleList } from "@/components/vehicle-list";
import { VehicleDetailPanel } from "@/components/vehicle-detail-panel";
import { SettingsPanel } from "@/components/settings-panel";
import { FilterPanel } from "@/components/filter-panel";
import { Button } from "@/components/ui/button";
import { PanelLeftClose, PanelLeft } from "lucide-react";

import { useEffect } from "react";
import { useDashboard } from "./hooks/useDashboard";

export default function Dashboard() {
  const { state, actions, computed, refs } = useDashboard();

  // Close filter panel when clicking outside
  useEffect(() => {
    if (!state.showFilters) return;
    function handleClick(event: MouseEvent) {
      if (
        refs.filterRef.current &&
        !refs.filterRef.current.contains(event.target as Node)
      ) {
        actions.setShowFilters(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [state.showFilters, refs.filterRef, actions]);

  if (state.isLoggingIn) return <div>Loading...</div>;
  if (state.loginError) return <div>{state.loginError}</div>;

  return (
    <div className="h-screen flex flex-col bg-background">
      <Header
        vehicleCount={computed.vehicles.length}
        onlineCount={computed.onlineCount}
        isRefreshing={state.isRefreshing}
        notifications={state.notifications}
        onMarkRead={actions.onMarkRead}
        onMarkAllRead={actions.onMarkAllRead}
        onDeleteNotification={actions.onDeleteNotification}
        onVehicleClick={actions.onNotificationVehicleClick}
        onSettingsClick={actions.onOpenSettings}
        onFilterClick={() => actions.setShowFilters((v: boolean) => !v)}
        onOnlineClick={actions.onShowOnline}
        isFilterOpen={state.showFilters}
        filterCount={computed.activeFilterCount}
      />

      <div className="flex-1 flex overflow-hidden">
        <div className={`transition-all ${state.sidebarOpen ? "w-80" : "w-0"}`}>
          <VehicleList
            vehicles={computed.displayedVehicles}
            selectedVehicleId={state.selectedVehicleId}
            onVehicleSelect={actions.onSelectVehicle}
          />
        </div>

        <div className="flex-1 relative">
          <Button
            variant="secondary"
            size="icon"
            onClick={actions.toggleSidebar}
            className="absolute top-4 left-4 z-50"
          >
            {state.sidebarOpen ? <PanelLeftClose /> : <PanelLeft />}
          </Button>

          {state.showFilters && (
            <div ref={refs.filterRef} className="absolute top-4 right-4 z-50">
              <FilterPanel
                filters={state.filters as import("@/lib/types").VehicleFilter}
                onFiltersChange={actions.setFilters}
                activeFilterCount={computed.activeFilterCount}
              />
            </div>
          )}

          {refs.VehicleMapComponent && (
            <refs.VehicleMapComponent
              vehicles={computed.displayedVehicles}
              selectedVehicleId={state.selectedVehicleId}
              onVehicleSelect={actions.onSelectVehicle}
            />
          )}
        </div>

        {state.showDetailPanel && state.selectedVehicle && (
          <VehicleDetailPanel
            vehicle={state.selectedVehicle}
            contract={state.selectedContract}
            onClose={actions.closeDetail}
            onLocate={function (): void {
              throw new Error("Function not implemented.");
            }}
          />
        )}
      </div>

      {state.showSettings && (
        <SettingsPanel
          settings={state.settings}
          onSettingsChange={actions.setSettings}
          onClose={actions.closeSettings}
        />
      )}
    </div>
  );
}
