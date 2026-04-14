"use client";

import { useEffect, useState } from "react";
import { X, Map, Bell, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";

interface SettingsPanelProps {
  settings: {
    autoRefresh: boolean;
    refreshInterval: number;
    showOfflineVehicles: boolean;
    clusterMarkers: boolean;
    soundAlerts: boolean;
    desktopNotifications: boolean;
  };
  onSettingsChange: (settings: SettingsPanelProps["settings"]) => void;
  onClose: () => void;
}

export function SettingsPanel({
  settings,
  onSettingsChange,
  onClose,
}: SettingsPanelProps) {
  const [localSettings, setLocalSettings] = useState(settings);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleChange = <K extends keyof typeof localSettings>(
    key: K,
    value: (typeof localSettings)[K],
  ) => {
    const newSettings = { ...localSettings, [key]: value };
    setLocalSettings(newSettings);
    onSettingsChange(newSettings);
  };

  return (
    <div className="fixed inset-0 z-2000 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md bg-card border border-border rounded-xl shadow-2xl">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">
            Самбарын тохиргоо
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="p-6 space-y-6">
          {/* Map Settings */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Map className="h-5 w-5 text-primary" />
              <h3 className="font-medium text-foreground">
                Газрын зургийн тохиргоо
              </h3>
            </div>
            <div className="space-y-4 pl-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Офлайн тээврийг харуулах
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Идэвхгүй тээврийг жагсаалтад харуулна
                  </p>
                </div>
                <Switch
                  checked={localSettings.showOfflineVehicles}
                  onCheckedChange={(checked) =>
                    handleChange("showOfflineVehicles", checked)
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Маркеруудыг бүлэглэх
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Ойролцоох тээврүүдийг нэгтгэн харуулна
                  </p>
                </div>
                <Switch
                  checked={localSettings.clusterMarkers}
                  onCheckedChange={(checked) =>
                    handleChange("clusterMarkers", checked)
                  }
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Refresh Settings */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <RefreshCw className="h-5 w-5 text-primary" />
              <h3 className="font-medium text-foreground">Өгөгдөл шинэчлэлт</h3>
            </div>
            <div className="space-y-4 pl-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Автоматаар шинэчлэх
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Тээврийн мэдээллийг автоматаар шинэчилнэ
                  </p>
                </div>
                <Switch
                  checked={localSettings.autoRefresh}
                  onCheckedChange={(checked) =>
                    handleChange("autoRefresh", checked)
                  }
                />
              </div>
              {localSettings.autoRefresh && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-foreground">Шинэчлэх давтамж</p>
                    <span className="text-sm font-medium text-primary">
                      {localSettings.refreshInterval}s
                    </span>
                  </div>
                  <Slider
                    value={[localSettings.refreshInterval]}
                    onValueChange={([value]) =>
                      handleChange("refreshInterval", value)
                    }
                    min={3}
                    max={30}
                    step={1}
                  />
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Notification Settings */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Bell className="h-5 w-5 text-primary" />
              <h3 className="font-medium text-foreground">Мэдэгдэл</h3>
            </div>
            <div className="space-y-4 pl-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Дууны анхааруулга
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Чухал анхааруулгад дуу тоглуулна
                  </p>
                </div>
                <Switch
                  checked={localSettings.soundAlerts}
                  onCheckedChange={(checked) =>
                    handleChange("soundAlerts", checked)
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Десктоп мэдэгдэл
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Хөтөч дээр мэдэгдэл харуулна
                  </p>
                </div>
                <Switch
                  checked={localSettings.desktopNotifications}
                  onCheckedChange={(checked) =>
                    handleChange("desktopNotifications", checked)
                  }
                />
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-border space-y-3">
          <Button className="w-full" onClick={onClose}>
            Тохиргоог хадгалах
          </Button>
          <Button
            className="w-full bg-destructive text-white hover:bg-destructive/90"
            variant="destructive"
            onClick={() => {
              localStorage.removeItem("token");
              window.location.href = "/";
            }}
          >
            Гарах (Logout)
          </Button>
        </div>
      </div>
    </div>
  );
}
