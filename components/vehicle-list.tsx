"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import {
  Truck,
  Search,
  Gauge,
  Clock,
  ChevronRight,
  Activity,
  WifiOff,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Vehicle } from "@/lib/types";

interface VehicleListProps {
  vehicles: Vehicle[];
  selectedVehicleId: string | null;
  onVehicleSelect: (vehicleId: string) => void;
}

export function VehicleList({
  vehicles,
  selectedVehicleId,
  onVehicleSelect,
}: VehicleListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "online" | "offline"
  >("all");

  // Performance: Memoize stats and filtered list
  const counts = useMemo(
    () => ({
      all: vehicles.length,
      online: vehicles.filter((v) => v.status === "online").length,
      offline: vehicles.filter((v) => v.status === "offline").length,
    }),
    [vehicles],
  );

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const matchesStatus =
        statusFilter === "all" || vehicle.status === statusFilter;
      const matchesSearch =
        vehicle.plateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        vehicle.driverName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [vehicles, statusFilter, searchQuery]);

  return (
    <div className="flex flex-col h-full bg-slate-50/50 border-r border-slate-200/60 w-80 lg:w-80 overflow-hidden">
      {/* Header Section */}
      <div className="p-5 bg-white space-y-4 border-b border-slate-200/60 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600" />
            Хяналтын самбар
          </h2>
          <Badge
            variant="outline"
            className="bg-slate-50 text-slate-500 font-mono text-[10px]"
          >
            TOTAL: {counts.all}
          </Badge>
        </div>

        {/* Segmented Control Style Filters */}
        <div className="flex p-1 bg-slate-100/80 rounded-lg gap-1">
          {(["all", "online", "offline"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider transition-all",
                statusFilter === filter
                  ? "bg-white text-blue-600 shadow-sm ring-1 ring-slate-200"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50",
              )}
            >
              {filter === "online" && <Activity className="h-3 w-3" />}
              {filter === "offline" && <WifiOff className="h-3 w-3" />}
              {filter === "all"
                ? "Бүгд"
                : filter === "online"
                  ? "Live"
                  : "Offline"}
              <span className="opacity-50 text-[10px]">({counts[filter]})</span>
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          <Input
            placeholder="Дугаар, жолоочийн нэрээр хайх..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10 bg-slate-50 border-slate-200 focus:bg-white focus:ring-blue-500/10 transition-all text-sm placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* List Content */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-2 custom-scrollbar">
        {filteredVehicles.map((vehicle) => {
          const isSelected = selectedVehicleId === vehicle.id;
          return (
            <button
              key={vehicle.id}
              onClick={() => onVehicleSelect(vehicle.id)}
              className={cn(
                "group relative w-full p-3 rounded-2xl transition-all duration-200 border text-left",
                isSelected
                  ? "bg-white border-blue-200 shadow-md ring-1 ring-blue-50"
                  : "bg-transparent border-transparent hover:bg-white hover:border-slate-200 hover:shadow-sm",
              )}
            >
              <div className="flex items-center gap-3">
                {/* Icon/Avatar with Status Dot */}
                <div className="relative">
                  <div
                    className={cn(
                      "p-2.5 rounded-xl transition-colors",
                      isSelected
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-500 group-hover:bg-blue-50",
                    )}
                  >
                    <Truck className="h-5 w-5" />
                  </div>
                  <span
                    className={cn(
                      "absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white shadow-sm",
                      vehicle.status === "online"
                        ? "bg-emerald-500"
                        : "bg-slate-300",
                    )}
                  />
                </div>

                {/* Vehicle Data */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "font-mono font-bold tracking-tight text-base",
                        isSelected ? "text-blue-600" : "text-slate-900",
                      )}
                    >
                      {vehicle.plateNumber}
                    </span>
                    <ChevronRight
                      className={cn(
                        "h-4 w-4 transition-transform",
                        isSelected
                          ? "text-blue-400 translate-x-1"
                          : "text-slate-300 group-hover:translate-x-0.5",
                      )}
                    />
                  </div>

                  <div className="flex items-center gap-1.5 mt-0.5">
                    <p className="text-xs font-medium text-slate-500 truncate">
                      {vehicle.driverName}
                    </p>
                    <span className="text-[10px] text-slate-300">•</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                      Cargo
                    </span>
                  </div>

                  {/* Micro Indicators */}
                  <div className="flex items-center gap-4 mt-2.5">
                    <div className="flex items-center gap-1">
                      <Gauge
                        className={cn(
                          "h-3 w-3",
                          isSelected ? "text-blue-400" : "text-slate-400",
                        )}
                      />
                      <span
                        className={cn(
                          "text-[11px] font-bold",
                          isSelected ? "text-slate-700" : "text-slate-500",
                        )}
                      >
                        {vehicle.speed}{" "}
                        <span className="text-[9px] font-medium opacity-60">
                          KM/H
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-slate-400" />
                      <span className="text-[11px] font-medium text-slate-500 uppercase tracking-tight">
                        {new Date(vehicle.lastUpdate).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Selection Active Bar */}
              {isSelected && (
                <div className="absolute left-0 top-4 bottom-4 w-1 bg-blue-600 rounded-r-full" />
              )}
            </button>
          );
        })}

        {filteredVehicles.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400 space-y-3">
            <div className="p-4 bg-slate-100 rounded-full">
              <Search className="h-6 w-6 opacity-20" />
            </div>
            <p className="text-sm font-medium">Тээвэр олдсонгүй</p>
          </div>
        )}
      </div>
    </div>
  );
}
