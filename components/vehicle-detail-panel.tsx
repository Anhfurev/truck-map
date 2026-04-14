"use client";

import { useState } from "react";
import {
  X,
  MapPin,
  Gauge,
  Clock,
  Truck,
  Navigation,
  Calendar,
  Building2,
  Copy,
  Check,
  User,
  ShieldCheck,
  Hash,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Vehicle } from "@/lib/types";
import { cn } from "@/lib/utils";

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

  const handleCopy = async () => {
    await navigator.clipboard.writeText(
      `${vehicle.latitude.toFixed(5)}, ${vehicle.longitude.toFixed(5)}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <aside className="w-[400px] bg-white/80 backdrop-blur-md border-l border-slate-200/60 h-full flex flex-col shadow-[0_-8px_30px_rgb(0,0,0,0.04)] animate-in slide-in-from-right duration-500 ease-out">
      {/* 1. Glassy Header */}
      <div className="relative p-6 pb-8 overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-blue-50 rounded-full blur-3xl opacity-50" />

        <div className="relative flex items-start justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="bg-slate-900 text-white px-3 py-1.5 rounded-lg font-mono text-xl font-bold tracking-wider shadow-lg shadow-slate-200">
                {vehicle.plateNumber}
              </div>
              <Badge
                className={cn(
                  "h-6 px-2.5 text-[10px] uppercase tracking-widest font-bold border-none",
                  vehicle.status === "online"
                    ? "bg-emerald-500/10 text-emerald-600"
                    : "bg-slate-100 text-slate-400",
                )}
              >
                {vehicle.status === "online" ? "Live" : "Offline"}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-slate-500">
              <span className="flex items-center gap-1.5 text-xs font-medium">
                <Truck className="h-3.5 w-3.5" />{" "}
                {contract?.type || "Standard Truck"}
              </span>
              <span className="flex items-center gap-1.5 text-xs font-medium">
                <Hash className="h-3.5 w-3.5" /> ID: {vehicle.id.split("-")[1]}
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-full h-10 w-10 hover:bg-slate-100 transition-all active:scale-95"
          >
            <X className="h-5 w-5 text-slate-400" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 space-y-8 pb-10">
        {/* 2. Key Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50/50 border border-slate-100 p-4 rounded-2xl transition-hover hover:border-blue-100">
            <div className="flex items-center gap-2 mb-2 text-slate-400">
              <Gauge className="h-4 w-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Одоогийн хурд
              </span>
            </div>
            <p className="text-2xl font-black text-slate-900 italic">
              {vehicle.speed}{" "}
              <span className="text-xs font-medium not-italic text-slate-400">
                км/ц
              </span>
            </p>
          </div>
          <div className="bg-slate-50/50 border border-slate-100 p-4 rounded-2xl transition-hover hover:border-blue-100">
            <div className="flex items-center gap-2 mb-2 text-slate-400">
              <Activity className="h-4 w-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Ачаалал
              </span>
            </div>
            <p className="text-2xl font-black text-slate-900">
              92<span className="text-xs font-medium text-slate-400">%</span>
            </p>
          </div>
        </div>

        {/* 3. Driver Info Card */}
        <div className="group relative bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white shadow-inner">
              <User className="h-7 w-7" />
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-0.5">
                Үндсэн Жолооч
              </p>
              <h4 className="text-base font-bold text-slate-900">
                {vehicle.driverName}
              </h4>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                <Building2 className="h-3 w-3" /> {vehicle.contractCompany}
              </p>
            </div>
          </div>
        </div>

        {/* 4. Tracking Timeline */}
        <section className="space-y-4">
          <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">
            Ложистик статус
          </h5>
          <div className="relative space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100 before:content-['']">
            {/* Start point */}
            <div className="relative pl-10">
              <div className="absolute left-0 top-1 h-6 w-6 rounded-full bg-blue-50 border-4 border-white shadow-sm flex items-center justify-center">
                <div className="h-2 w-2 rounded-full bg-blue-500" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">
                    Байршил
                  </p>
                  <p className="text-sm font-bold text-slate-800">
                    {vehicle.latitude.toFixed(4)},{" "}
                    {vehicle.longitude.toFixed(4)}
                  </p>
                </div>
                <button
                  onClick={handleCopy}
                  className="p-2 rounded-lg hover:bg-slate-50 text-slate-400 transition-colors"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Destination */}
            <div className="relative pl-10">
              <div className="absolute left-0 top-1 h-6 w-6 rounded-full bg-slate-100 border-4 border-white shadow-sm flex items-center justify-center">
                <MapPin className="h-3 w-3 text-slate-400" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">
                  Очих цэг
                </p>
                <p className="text-sm font-bold text-slate-800">
                  {vehicle.destination || "Тодорхойгүй"}
                </p>
                {vehicle.estimatedArrival && (
                  <div className="mt-2 inline-flex items-center gap-2 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-bold">
                    <Clock className="h-3 w-3" />
                    ETA:{" "}
                    {new Date(vehicle.estimatedArrival).toLocaleTimeString(
                      "mn-MN",
                      { hour: "2-digit", minute: "2-digit" },
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Contract Quick-View */}
        {contract && (
          <div className="p-5 rounded-2xl bg-slate-900 text-white relative overflow-hidden">
            <ShieldCheck className="absolute -right-4 -bottom-4 h-24 w-24 text-white/5 rotate-12" />
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
              Гэрээний хураангуй
            </p>
            <div className="grid grid-cols-2 gap-4 relative">
              <div className="space-y-1">
                <p className="text-[10px] text-slate-500 uppercase">Дугаар</p>
                <p className="text-xs font-bold font-mono">
                  {contract.vga || "N/A"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] text-slate-500 uppercase">Маршрут</p>
                <p className="text-xs font-bold truncate">
                  {contract.route || "Local"}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Timestamp */}
      <div className="p-6 border-t border-slate-100 flex items-center justify-between bg-slate-50/30">
        <div className="flex items-center gap-2 text-slate-400">
          <Calendar className="h-3.5 w-3.5" />
          <span className="text-[10px] font-medium tracking-tight">
            Сүүлийн шинэчлэлт:{" "}
            {new Date(vehicle.lastUpdate).toLocaleTimeString()}
          </span>
        </div>
      </div>
    </aside>
  );
}
