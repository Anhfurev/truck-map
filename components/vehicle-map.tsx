"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import "leaflet.markercluster";
import type { Vehicle } from "@/lib/types";

interface VehicleMapProps {
  vehicles: Vehicle[];
  selectedVehicleId: string | null;
  onVehicleSelect: (vehicleId: string) => void;
  clusterMarkers?: boolean;
}

const DEFAULT_CENTER: [number, number] = [47.9188, 106.9176];
const DEFAULT_ZOOM = 6;

const hasValidCoordinates = (vehicle: Vehicle) => {
  return (
    Number.isFinite(vehicle.latitude) && Number.isFinite(vehicle.longitude)
  );
};

const getMarkerColors = (status: Vehicle["status"], isSelected: boolean) => {
  if (isSelected) {
    return {
      fillColor: "#0f172a",
      color: "#0044ff",
    };
  }

  return status === "online"
    ? {
        fillColor: "#0044ff",
        color: "#0044ff",
      }
    : {
        fillColor: "#9ca3af",
        color: "#e5e7eb",
      };
};

const createVehicleIcon = (status: Vehicle["status"], isSelected: boolean) => {
  const { fillColor, color } = getMarkerColors(status, isSelected);
  const size = isSelected ? 36 : 32;

  return L.divIcon({
    className: "",
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        background: ${fillColor};
        border: 3px solid ${color};
        border-radius: 12px;
        box-shadow: 0 6px 18px rgba(0,68,255,0.28);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <svg
          width="${isSelected ? 20 : 18}"
          height="${isSelected ? 20 : 18}"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M5 16L6.8 10.6C7.08 9.75 7.87 9.18 8.77 9.18H15.23C16.13 9.18 16.92 9.75 17.2 10.6L19 16"
            stroke="white"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M4.5 16H19.5V18.1C19.5 18.65 19.05 19.1 18.5 19.1H17.9C17.35 19.1 16.9 18.65 16.9 18.1V17.6H7.1V18.1C7.1 18.65 6.65 19.1 6.1 19.1H5.5C4.95 19.1 4.5 18.65 4.5 18.1V16Z"
            fill="white"
          />
          <path
            d="M8.2 12.2H15.8"
            stroke="${color}"
            stroke-width="1.5"
            stroke-linecap="round"
          />
          <circle cx="7.6" cy="16.2" r="1.3" fill="${color}" />
          <circle cx="16.4" cy="16.2" r="1.3" fill="${color}" />
        </svg>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
};

const createLabelHtml = (vehicle: Vehicle) => {
  return `
    <div style="
      background: #0044ff;
      color: white;
      border-radius: 999px;
      padding: 3px 8px;
      font-size: 11px;
      font-weight: 700;
      line-height: 1.2;
      box-shadow: 0 4px 12px rgba(0, 68, 255, 0.28);
      white-space: nowrap;
      border: 1px solid #0044ff;
    ">${vehicle.plateNumber}</div>
  `;
};

export function VehicleMap({
  vehicles,
  selectedVehicleId,
  onVehicleSelect,
  clusterMarkers = false,
}: VehicleMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const clusterGroupRef = useRef<
    L.LayerGroup<any> | L.MarkerClusterGroup | null
  >(null);
  const initialFitDoneRef = useRef(false);
  const latestVehiclesRef = useRef<Vehicle[]>(vehicles);

  useEffect(() => {
    latestVehiclesRef.current = vehicles;
  }, [vehicles]);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    mapRef.current = L.map(mapContainerRef.current, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
    });

    L.control.zoom({ position: "topright" }).addTo(mapRef.current);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapRef.current);

    clusterGroupRef.current = clusterMarkers
      ? L.markerClusterGroup({
          maxClusterRadius: 50,
          spiderfyOnMaxZoom: true,
          showCoverageOnHover: false,
          animate: false,
          animateAddingMarkers: false,
          iconCreateFunction: (cluster) => {
            const count = cluster.getChildCount();

            return L.divIcon({
              className: "",
              html: `
                <div style="
                  width: 44px;
                  height: 44px;
                  border-radius: 999px;
                  background: #0044ff;
                  border: 3px solid #0044ff;
                  box-shadow: 0 8px 20px rgba(0,68,255,0.32);
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  color: white;
                  font-size: 14px;
                  font-weight: 800;
                  letter-spacing: 0.02em;
                ">${count}</div>
              `,
              iconSize: [44, 44],
              iconAnchor: [22, 22],
            });
          },
        })
      : L.layerGroup();

    mapRef.current.addLayer(clusterGroupRef.current);

    const sizeTimer = window.setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 100);

    return () => {
      window.clearTimeout(sizeTimer);
      const clusterGroup = clusterGroupRef.current;
      if (clusterGroup) {
        clusterGroup.clearLayers();
      }
      markersRef.current.forEach((marker) => marker.off());
      markersRef.current.clear();
      clusterGroupRef.current = null;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const currentLayer = clusterGroupRef.current;

    if (!map || !currentLayer) return;

    map.removeLayer(currentLayer);
    currentLayer.clearLayers();
    markersRef.current.forEach((marker) => marker.off());
    markersRef.current.clear();

    clusterGroupRef.current = clusterMarkers
      ? L.markerClusterGroup({
          maxClusterRadius: 50,
          spiderfyOnMaxZoom: true,
          showCoverageOnHover: false,
          animate: false,
          animateAddingMarkers: false,
          iconCreateFunction: (cluster) => {
            const count = cluster.getChildCount();

            return L.divIcon({
              className: "",
              html: `
                <div style="
                  width: 44px;
                  height: 44px;
                  border-radius: 999px;
                  background: #0044ff;
                  border: 3px solid #0044ff;
                  box-shadow: 0 8px 20px rgba(0,68,255,0.32);
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  color: white;
                  font-size: 14px;
                  font-weight: 800;
                  letter-spacing: 0.02em;
                ">${count}</div>
              `,
              iconSize: [44, 44],
              iconAnchor: [22, 22],
            });
          },
        })
      : L.layerGroup();

    map.addLayer(clusterGroupRef.current);
  }, [clusterMarkers]);

  // Update markers
  useEffect(() => {
    const map = mapRef.current;
    const clusterGroup = clusterGroupRef.current;

    if (!map || !clusterGroup) return;

    const visibleVehicles = vehicles.filter(hasValidCoordinates);

    const currentMarkerIds = new Set(markersRef.current.keys());
    const newVehicleIds = new Set(visibleVehicles.map((vehicle) => vehicle.id));

    // Remove old markers
    currentMarkerIds.forEach((id) => {
      if (!newVehicleIds.has(id)) {
        const marker = markersRef.current.get(id);
        if (marker) {
          if (clusterGroup.hasLayer(marker)) {
            clusterGroup.removeLayer(marker);
          }
          marker.off();
          markersRef.current.delete(id);
        }
      }
    });

    // Update or create markers
    visibleVehicles.forEach((vehicle) => {
      const existingMarker = markersRef.current.get(vehicle.id);
      const isSelected = vehicle.id === selectedVehicleId;
      const nextLatLng = L.latLng(vehicle.latitude, vehicle.longitude);

      if (existingMarker) {
        const currentLatLng = existingMarker.getLatLng();
        const coordinatesChanged = currentLatLng.distanceTo(nextLatLng) > 0;

        if (clusterGroup.hasLayer(existingMarker)) {
          clusterGroup.removeLayer(existingMarker);
        }

        if (coordinatesChanged) {
          existingMarker.setLatLng(nextLatLng);
        }

        existingMarker.setIcon(createVehicleIcon(vehicle.status, isSelected));
        existingMarker.setPopupContent(createPopupContent(vehicle));
        existingMarker.unbindTooltip();
        existingMarker.bindTooltip(createLabelHtml(vehicle), {
          permanent: true,
          direction: "top",
          offset: [0, -10],
          opacity: 1,
          className: "border-0 bg-transparent shadow-none",
        });
        clusterGroup.addLayer(existingMarker);
      } else {
        const marker = L.marker(nextLatLng, {
          icon: createVehicleIcon(vehicle.status, isSelected),
        });

        marker.bindPopup(createPopupContent(vehicle), {
          className: "vehicle-popup",
          maxWidth: 280,
        });
        marker.bindTooltip(createLabelHtml(vehicle), {
          permanent: true,
          direction: "top",
          offset: [0, -10],
          opacity: 1,
          className: "border-0 bg-transparent shadow-none",
        });

        marker.on("click", () => {
          onVehicleSelect(vehicle.id);
        });

        clusterGroup.addLayer(marker);
        markersRef.current.set(vehicle.id, marker);
      }
    });

    // Fit map to show all vehicles on initial load
    if (!initialFitDoneRef.current && visibleVehicles.length > 0 && map) {
      const bounds = L.latLngBounds(
        visibleVehicles.map((vehicle) => [vehicle.latitude, vehicle.longitude]),
      );
      map.fitBounds(bounds, { padding: [50, 50] });
      initialFitDoneRef.current = true;
    }
  }, [vehicles, onVehicleSelect, selectedVehicleId]);

  // Handle selected vehicle
  useEffect(() => {
    if (!mapRef.current || !selectedVehicleId) return;

    const vehicle = latestVehiclesRef.current.find(
      (item) => item.id === selectedVehicleId,
    );
    if (!vehicle || !hasValidCoordinates(vehicle)) return;

    mapRef.current.setView([vehicle.latitude, vehicle.longitude], 15, {
      animate: true,
      duration: 0.5,
    });

    const marker = markersRef.current.get(selectedVehicleId);
    if (marker) {
      marker.openPopup();
    }
  }, [selectedVehicleId]);

  return (
    <div
      ref={mapContainerRef}
      className="relative z-0 h-150 min-h-125 w-full border border-gray-200 md:h-full"
    />
  );
}

function createPopupContent(vehicle: Vehicle): string {
  const statusColor = vehicle.status === "online" ? "#0044ff" : "#9ca3af";
  const lastUpdate = new Date(vehicle.lastUpdate).toLocaleTimeString();

  return `
    <div style="font-family: system-ui, -apple-system, sans-serif; padding: 4px; min-width: 220px;">
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
        <div style="
          width: 10px;
          height: 10px;
          background: ${statusColor};
          border-radius: 50%;
        "></div>
        <span style="
          font-weight: 700;
          font-size: 16px;
          color: #1e293b;
        ">${vehicle.plateNumber}</span>
        <span style="
          font-size: 11px;
          padding: 2px 8px;
          background: #f1f5f9;
          border-radius: 10px;
          color: #475569;
          text-transform: capitalize;
        ">${vehicle.vehicleType}</span>
      </div>
      <div style="display: grid; gap: 10px; font-size: 13px; color: #475569;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span>Driver</span>
          <span style="font-weight: 600; color: #1e293b;">${vehicle.driverName}</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span>Speed</span>
          <span style="font-weight: 600; color: #1e293b;">${vehicle.speed} km/h</span>
        </div>
      
        ${
          vehicle.destination
            ? `
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span>Destination</span>
          <span style="font-weight: 600; color: #1e293b; font-size: 12px; max-width: 120px; text-align: right;">${vehicle.destination}</span>
        </div>
        `
            : ""
        }
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span>Last Update</span>
          <span style="font-weight: 500; color: #64748b; font-size: 12px;">${lastUpdate}</span>
        </div>
      </div>
      <div style="
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid #e2e8f0;
        text-align: center;
        font-size: 11px;
        color: #0044ff;
        cursor: pointer;
      ">Click for full details</div>
    </div>
  `;
}
