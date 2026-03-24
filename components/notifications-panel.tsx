"use client";

import { AlertTriangle, Info, AlertCircle, Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Notification } from "@/lib/types";

interface NotificationsPanelProps {
  notifications: Notification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDelete: (id: string) => void;
  onVehicleClick: (vehicleId: string) => void;
}

import React from "react";

export function NotificationsPanel({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onDelete,
  onVehicleClick,
}: NotificationsPanelProps) {
  const unreadCount = notifications.filter((n: Notification) => !n.read).length;


  const getItemTone = (type: Notification["type"], read: boolean) => {
    if (read) {
      return "border-border/60 bg-background/70";
    }

    switch (type) {
      case "alert":
        return "border-destructive/20 bg-destructive/5";
      case "warning":
        return "border-warning/30 bg-warning/10";
      case "info":
        return "border-primary/20 bg-primary/5";
    }
  };

  const getIcon = (type: Notification["type"]) => {
    switch (type) {
      case "alert":
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      case "warning":
        return <AlertCircle className="h-4 w-4 text-warning" />;
      case "info":
        return <Info className="h-4 w-4 text-primary" />;
    }
  };

  const formatTime = (timestamp: string) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes} мин`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} цаг`;
    return `${Math.floor(hours / 24)} өдөр`;
  };

  return (
    <div className="w-104 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
      <div className="border-b border-border bg-muted/30 px-4 py-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold text-foreground">Мэдэгдэл</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Сүүлийн анхааруулга болон системийн мэдээлэл
            </p>
          </div>
          <div className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
            {notifications.length}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {unreadCount} уншаагүй
          </p>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="h-8"
              onClick={onMarkAllRead}
            >
              <Check className="mr-1 h-4 w-4" />
              Бүгдийг уншсан болгох
            </Button>
          )}
        </div>
      </div>

      <ScrollArea className="h-104">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <Info className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>Мэдэгдэл алга</p>
          </div>
        ) : (
          <div className="space-y-3 p-3">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`rounded-xl border p-3 transition-colors ${getItemTone(
                  notification.type,
                  notification.read,
                )}`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-lg bg-background/80 p-2 shadow-sm">
                    {getIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        {!notification.read && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                        )}
                        <p
                          className={`text-sm font-medium truncate ${
                            notification.read
                              ? "text-muted-foreground"
                              : "text-foreground"
                          }`}
                        >
                          {notification.title}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatTime(notification.timestamp)}
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-sm leading-5 ${
                        notification.read
                          ? "text-muted-foreground"
                          : "text-foreground/80"
                      }`}
                    >
                      {notification.message}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {notification.vehicleId && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 rounded-lg"
                          onClick={() =>
                            onVehicleClick(notification.vehicleId!)
                          }
                        >
                          Тээврийг харах
                        </Button>
                      )}
                      {!notification.read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 rounded-lg"
                          onClick={() => onMarkRead(notification.id)}
                        >
                          <Check className="mr-1 h-3.5 w-3.5" />
                          Уншсан болгох
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => onDelete(notification.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
