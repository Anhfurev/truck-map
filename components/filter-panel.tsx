"use client";

import { Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { VehicleFilter } from "@/lib/types";

interface FilterPanelProps {
  filters: VehicleFilter;
  onFiltersChange: (filters: VehicleFilter) => void;
  activeFilterCount: number;
}

export function FilterPanel({
  filters,
  onFiltersChange,
  activeFilterCount,
}: FilterPanelProps) {
  const statusLabelMap: Record<VehicleFilter["status"], string> = {
    all: "Бүгд",
    online: "Онлайн",
    offline: "Офлайн",
  };

  const handleStatusChange = (status: VehicleFilter["status"]) => {
    onFiltersChange({ ...filters, status });
  };

  const handleSpeedChange = (speedRange: VehicleFilter["speedRange"]) => {
    onFiltersChange({ ...filters, speedRange });
  };

  const clearFilters = () => {
    onFiltersChange({ status: "all", speedRange: "all" });
  };

  return (
    <div className="w-84 rounded-2xl border border-border bg-card shadow-xl p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Filter className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground leading-none">
              Шүүлтүүр
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Жагсаалт болон газрын зурагт нөлөөлнө
            </p>
          </div>
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              {activeFilterCount}
            </Badge>
          )}
        </div>
        {activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-7 px-2 text-xs"
          >
            <X className="h-3 w-3 mr-1" />
            Цэвэрлэх
          </Button>
        )}
      </div>

      {/* Status Filter */}
      <div className="mb-4 rounded-xl border border-border/70 bg-muted/35 p-3">
        <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
          Төлөв
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(["all", "online", "offline"] as const).map((status) => (
            <Button
              key={status}
              variant={filters.status === status ? "default" : "outline"}
              size="sm"
              onClick={() => handleStatusChange(status)}
              className="h-9 text-xs rounded-lg capitalize"
            >
              {statusLabelMap[status]}
            </Button>
          ))}
        </div>
      </div>

      {/* Speed Range Filter */}
      <div className="rounded-xl border border-border/70 bg-muted/35 p-3">
        <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
          Хурд
        </p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: "all", label: "Бүгд" },
            { value: "stopped", label: "Зогссон" },
            { value: "moving", label: "1-60 km/h" },
            { value: "fast", label: "60+ km/h" },
          ].map((option) => (
            <Button
              key={option.value}
              variant={
                filters.speedRange === option.value ? "default" : "outline"
              }
              size="sm"
              onClick={() =>
                handleSpeedChange(option.value as VehicleFilter["speedRange"])
              }
              className="h-9 text-xs rounded-lg"
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
