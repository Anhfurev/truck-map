"use client";

import { Header } from "@/components/header";
import { VehicleList } from "@/components/vehicle-list";
import { VehicleDetailPanel } from "@/components/vehicle-detail-panel";
import { SettingsPanel } from "@/components/settings-panel";
import { FilterPanel } from "@/components/filter-panel";
import { Button } from "@/components/ui/button";
import { PanelLeftClose, PanelLeft } from "lucide-react";
import dynamic from "next/dynamic";
import { useDashboard } from "./dashboard/hooks/useDashboard";

export default function Dashboard() {
  const { state, actions, computed, refs } = useDashboard();

  if (state.isLoggingIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-muted-foreground">Нэвтэрч байна...</p>
        </div>
      </div>
    );
  }

  if (state.loginError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-destructive font-medium mb-2">
            {state.loginError}
          </p>
          <p className="text-muted-foreground text-sm">
            Системд нэвтрэхэд алдаа гарлаа
          </p>
        </div>
      </div>
    );
  }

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
        <div
          className={`transition-all duration-300 ${
            state.sidebarOpen ? "w-80" : "w-0"
          } overflow-hidden border-r border-border`}
        >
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
            className="absolute top-4 left-4 z-50 shadow-lg"
          >
            {state.sidebarOpen ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeft className="h-4 w-4" />
            )}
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

          <refs.VehicleMapComponent
            vehicles={computed.displayedVehicles}
            selectedVehicleId={state.selectedVehicleId}
            onVehicleSelect={actions.onSelectVehicle}
          />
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
