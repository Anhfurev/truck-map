"use client";

import { useState, useRef, useEffect } from "react";
import { Truck, Bell, Settings, RefreshCw, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { NotificationsPanel } from "./notifications-panel";
import type { Notification } from "@/lib/types";

interface HeaderProps {
  vehicleCount: number;
  onlineCount: number;
  isRefreshing: boolean;
  notifications: Notification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDeleteNotification: (id: string) => void;
  onVehicleClick: (vehicleId: string) => void;
  onSettingsClick: () => void;
  onFilterClick: () => void;
  onOnlineClick: () => void;
  isFilterOpen: boolean;
  filterCount: number;
}

export function Header({
  vehicleCount,
  onlineCount,
  isRefreshing,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onDeleteNotification,
  onVehicleClick,
  onSettingsClick,
  onFilterClick,
  onOnlineClick,
  isFilterOpen,
  filterCount,
}: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-16 bg-card   border-b border-border flex items-center justify-between px-6 relative z-1200">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary">
          <Truck className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-foreground">
            Тээврийн хяналтын самбар
          </h1>
          <p className="text-xs text-muted-foreground">
            Тээврийн хэрэгслийн бодит цагийн хяналт
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm">
          <Badge variant="secondary" className="gap-1">
            <span className="text-muted-foreground">Нийт:</span>
            <span className="font-semibold">{vehicleCount}</span>
          </Badge>
          <button
            type="button"
            onClick={onOnlineClick}
            className="rounded-md"
            title="Зөвхөн онлайн ачааны машинуудыг харуулах"
          >
            <Badge
              variant="secondary"
              className="gap-1 bg-success/10 text-success border-success/20 cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="font-semibold">{onlineCount} Идэвхтэй</span>
            </Badge>
          </button>
        </div>

        <div className="h-6 w-px bg-border" />

        <div className="flex items-center gap-1">
          <div
            className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-full ${
              isRefreshing
                ? "bg-primary/10 text-primary"
                : "bg-muted text-muted-foreground"
            }`}
          >
            <RefreshCw
              className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span>{isRefreshing ? "Шинэчилж байна..." : "Шууд"}</span>
          </div>
        </div>

        {/* Filter Button */}
        <Button
          variant="ghost"
          size="icon"
          className={`relative ${
            isFilterOpen
              ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
              : "text-muted-foreground hover:bg-primary hover:text-primary-foreground"
          }`}
          onClick={onFilterClick}
        >
          <Filter className="h-5 w-5" />
          {filterCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
              {filterCount}
            </span>
          )}
        </Button>

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <Button
            variant="ghost"
            size="icon"
            className={`relative ${
              showNotifications
                ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                : "text-muted-foreground hover:bg-primary hover:text-primary-foreground"
            }`}
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </Button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 z-1300">
              <NotificationsPanel
                notifications={notifications}
                onMarkRead={onMarkRead}
                onMarkAllRead={onMarkAllRead}
                onDelete={onDeleteNotification}
                onVehicleClick={(vehicleId) => {
                  onVehicleClick(vehicleId);
                  setShowNotifications(false);
                }}
              />
            </div>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:bg-primary hover:text-primary-foreground"
          onClick={onSettingsClick}
        >
          <Settings className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
}
