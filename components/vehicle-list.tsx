"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Truck, Search, Gauge, Clock } from "lucide-react";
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

  const filteredVehicles = vehicles.filter((vehicle) => {
    const matchesStatus =
      statusFilter === "all" || vehicle.status === statusFilter;
    const matchesSearch =
      vehicle.plateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle.driverName.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const onlineCount = vehicles.filter((v) => v.status === "online").length;
  const offlineCount = vehicles.filter((v) => v.status === "offline").length;

  return (
    <div className="flex flex-col h-full min-h-0 bg-card text-card-foreground">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold mb-3">Тээврийн жагсаалт</h2>
        <div className="flex gap-2 mb-3">
          <button
            type="button"
            onClick={() => setStatusFilter("online")}
            className="rounded-md"
          >
            <Badge
              variant="outline"
              className={
                statusFilter === "online"
                  ? "bg-success text-success-foreground border-success"
                  : "bg-success/15 text-success border-success/30 hover:bg-success/20"
              }
            >
              {onlineCount} Онлайн
            </Badge>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("offline")}
            className="rounded-md"
          >
            <Badge
              variant="outline"
              className={
                statusFilter === "offline"
                  ? "bg-muted-foreground text-background border-muted-foreground"
                  : "bg-muted-foreground/15 text-muted-foreground border-muted-foreground/30 hover:bg-muted-foreground/20"
              }
            >
              {offlineCount} Офлайн
            </Badge>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className="rounded-md"
          >
            <Badge
              variant="outline"
              className={
                statusFilter === "all"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-primary/8 text-primary border-primary/20 hover:bg-primary/12"
              }
            >
              Бүгд
            </Badge>
          </button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Тээвэр хайх..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-muted border-border placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Vehicle List (ScrollArea temporarily removed to debug update depth error) */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="p-2">
          {filteredVehicles.map((vehicle) => (
            <button
              key={vehicle.id}
              onClick={() => onVehicleSelect(vehicle.id)}
              className={`group w-full text-left p-3 rounded-xl mb-2 border transition-all duration-200 ${
                selectedVehicleId === vehicle.id
                  ? "border-border bg-primary/10 shadow-sm"
                  : "border-transparent hover:bg-muted/70 hover:border-border"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-1 p-2 rounded-full transition-colors ${
                    selectedVehicleId === vehicle.id
                      ? "bg-primary text-primary-foreground"
                      : vehicle.status === "online"
                        ? "bg-success/20"
                        : "bg-muted-foreground/20"
                  }`}
                >
                  <Truck
                    className={`h-4 w-4 ${
                      selectedVehicleId === vehicle.id
                        ? "text-primary-foreground"
                        : vehicle.status === "online"
                          ? "text-success"
                          : "text-muted-foreground"
                    }`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`font-semibold truncate ${
                        selectedVehicleId === vehicle.id
                          ? "text-foreground"
                          : "text-foreground"
                      }`}
                    >
                      {vehicle.plateNumber}
                    </span>
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        selectedVehicleId === vehicle.id
                          ? "bg-primary"
                          : vehicle.status === "online"
                            ? "bg-success"
                            : "bg-muted-foreground"
                      }`}
                    />
                  </div>
                  <p
                    className={`text-sm truncate ${
                      selectedVehicleId === vehicle.id
                        ? "text-foreground/80"
                        : "text-muted-foreground"
                    }`}
                  >
                    {vehicle.driverName}
                  </p>
                  <div
                    className={`flex items-center gap-3 mt-2 text-xs ${
                      selectedVehicleId === vehicle.id
                        ? "text-foreground/75"
                        : "text-muted-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <Gauge className="h-3 w-3" />
                      <span>{vehicle.speed} км/ц</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>
                        {new Date(vehicle.lastUpdate).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </button>
          ))}
          {filteredVehicles.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Truck className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Тээвэр олдсонгүй</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
