"use client";

import { useEffect, useState } from "react";
import {
  X,
  Phone,
  MapPin,
  Fuel,
  Gauge,
  Clock,
  Truck,
  Navigation,
  Calendar,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import type { Vehicle } from "@/lib/types";

interface VehicleDetailPanelProps {
  vehicle: Vehicle;
  contract?: any;
  onClose: () => void;
  onLocate: () => void;
}

export function VehicleDetailPanel({
  vehicle,
  contract,
  onClose,
  onLocate,
}: VehicleDetailPanelProps) {
  const [copied, setCopied] = useState(false);

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString("mn-MN", {
      month: "2-digit",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatETA = (timestamp?: string) => {
    if (!timestamp) return "Байхгүй";
    return new Date(timestamp).toLocaleTimeString("mn-MN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timeout = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  const vehicleTypeLabelMap: Record<Vehicle["vehicleType"], string> = {
    truck: "Ачааны машин",
    van: "Фургон",
    pickup: "Пикап",
  };

  const handleCopyCoordinates = async () => {
    await navigator.clipboard.writeText(
      `${vehicle.latitude.toFixed(5)}, ${vehicle.longitude.toFixed(5)}`,
    );
    setCopied(true);
  };

  const getVehicleIcon = (type: Vehicle["vehicleType"]) => {
    switch (type) {
      case "truck":
        return <Truck className="h-5 w-5" />;
      case "van":
        return <Truck className="h-5 w-5" />;
      case "pickup":
        return <Truck className="h-5 w-5" />;
    }
  };

  const getFuelColor = (level: number) => {
    if (level > 50) return "bg-success";
    if (level > 25) return "bg-warning";
    return "bg-destructive";
  };

  return (
    <div className="w-96 bg-card border-l border-border h-full flex flex-col">
      {/* Contract Info - Show all contract fields */}
      {contract && (
        <div className="p-4 border-b border-border bg-primary/5">
          <h3 className="text-sm font-semibold mb-2 text-primary">
            Гэрээний мэдээлэл
          </h3>
          <div className="text-xs text-muted-foreground space-y-1">
            <div>
              <b>Компани:</b>{" "}
              {contract.company || contract.contractCompany || "-"}
            </div>
            <div>
              <b>Дугаар:</b> {contract.plateNo || contract.plateNumber || "-"}
            </div>
            <div>
              <b>Төрөл:</b> {contract.type || "-"}
            </div>
            <div>
              <b>VGA:</b> {contract.vga || "-"}
            </div>
            <div>
              <b>Чиргүүл 1:</b> {contract.trailerPlateNo1 || "-"}
            </div>
            <div>
              <b>Чиргүүл 2:</b> {contract.trailerPlateNo2 || "-"}
            </div>
            <div>
              <b>Маршрут:</b> {contract.route || "-"}
            </div>
            <div>
              <b>Төлөв:</b> {contract.status || "-"}
            </div>
            {/* Show all other contract fields dynamically */}
            {Object.entries(contract).map(([key, value]) => {
              if (
                [
                  "company",
                  "contractCompany",
                  "plateNo",
                  "plateNumber",
                  "type",
                  "vga",
                  "trailerPlateNo1",
                  "trailerPlateNo2",
                  "route",
                  "status",
                ].includes(key)
              )
                return null;
              return (
                <div key={key}>
                  <b>{key}:</b> {String(value)}
                </div>
              );
            })}
          </div>
        </div>
      )}
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className={`p-3 rounded-xl ${
                vehicle.status === "online" ? "bg-success/10" : "bg-muted"
              }`}
            >
              {getVehicleIcon(vehicle.vehicleType)}
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                {vehicle.plateNumber}
              </h2>
              <p className="text-sm text-muted-foreground">
                {/* Prefer contract.type if available, else vehicleType */}
                {contract?.type || vehicleTypeLabelMap[vehicle.vehicleType]}
              </p>
              {contract?.company && (
                <p className="text-xs text-muted-foreground mt-1">
                  <b>Компани:</b> {contract.company}
                </p>
              )}
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className={
              vehicle.status === "online"
                ? "bg-success/10 text-success border-success/30"
                : "bg-muted text-muted-foreground border-muted-foreground/30"
            }
          >
            <span
              className={`w-2 h-2 rounded-full mr-1.5 ${
                vehicle.status === "online"
                  ? "bg-success animate-pulse"
                  : "bg-muted-foreground"
              }`}
            />
            {vehicle.status === "online" ? "Онлайн" : "Офлайн"}
          </Badge>
          <Badge
            variant="outline"
            className="bg-primary/8 text-primary border-primary/20"
          >
            {vehicleTypeLabelMap[vehicle.vehicleType]}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Driver Info */}
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Жолооч
          </h3>
          <div className="bg-muted/50 rounded-lg p-4 space-y-3">
            <p className="font-semibold text-foreground mb-1">
              {vehicle.driverName}
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {/* Phone number removed as requested */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Building2 className="h-4 w-4" />
                <span>Гэрээт компани: {vehicle.contractCompany}</span>
              </div>
            </div>
          </div>

          {/* Location Info */}
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Байршил
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-primary/6 rounded-lg border border-primary/10">
                <MapPin className="h-5 w-5 text-primary" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Координат</p>
                  <p className="text-sm font-medium text-foreground">
                    {vehicle.latitude.toFixed(5)},{" "}
                    {vehicle.longitude.toFixed(5)}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8"
                  onClick={handleCopyCoordinates}
                >
                  {copied ? "Хуулсан" : "Хуулах"}
                </Button>
              </div>
              {vehicle.destination && (
                <div className="flex items-center gap-3 p-3 bg-primary/6 rounded-lg border border-primary/10">
                  <Navigation className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Очих цэг</p>
                    <p className="text-sm font-medium text-foreground">
                      {vehicle.destination}
                    </p>
                  </div>
                </div>
              )}
              {vehicle.estimatedArrival && (
                <div className="flex items-center gap-3 p-3 bg-primary/6 rounded-lg border border-primary/10">
                  <Clock className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Хүрэх хугацаа
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      {formatETA(vehicle.estimatedArrival)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Vehicle Stats */}
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Тээврийн үзүүлэлт
            </h3>
            <div className="grid grid-cols-1 gap-3">
              <div className="p-3 bg-muted/50 rounded-lg border border-border/70">
                <div className="flex items-center gap-2 mb-1">
                  <Gauge className="h-4 w-4 text-primary" />
                  <span className="text-xs text-muted-foreground">Хурд</span>
                </div>
                <p className="text-xl font-bold text-foreground">
                  {vehicle.speed}{" "}
                  <span className="text-sm font-normal">км/ц</span>
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Last Update */}
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border border-border/70">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Сүүлийн шинэчлэлт</p>
              <p className="text-sm font-medium text-foreground">
                {formatTime(vehicle.lastUpdate)}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 border-t border-border space-y-2">
          <Button className="w-full" onClick={onLocate}>
            <MapPin className="h-4 w-4 mr-2" />
            Газрын зураг дээр харах
          </Button>
          <Button variant="outline" className="w-full">
            <Phone className="h-4 w-4 mr-2" />
            Жолооч руу залгах
          </Button>
        </div>
      </div>
    </div>
  );
}
