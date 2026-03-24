"use client";

import { useEffect, useRef } from "react";
import type { Vehicle } from "@/lib/types";

interface VehicleMapProps {
  vehicles: Vehicle[];
  selectedVehicleId: string | null;
  onVehicleSelect: (vehicleId: string) => void;
}

export function VehicleMap({
  vehicles,
  selectedVehicleId,
  onVehicleSelect,
}: VehicleMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Debug: log vehicles prop to verify coordinates
  useEffect(() => {
    console.log("VehicleMap vehicles:", vehicles);
  }, [vehicles]);
  const mapRef = useRef<any>(null);
  const clusterRef = useRef<any>(null);
  const markersRef = useRef<Map<string, any>>(new Map());
  const LRef = useRef<any>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    let cancelled = false;

    const init = async () => {
      const leaflet = await import("leaflet");
      const L = leaflet.default || leaflet;

      if (cancelled) return;

      await import("leaflet.markercluster");
      await import("leaflet/dist/leaflet.css");
      await import("leaflet.markercluster/dist/MarkerCluster.css");
      await import("leaflet.markercluster/dist/MarkerCluster.Default.css");

      if (cancelled) return;

      LRef.current = L;

      if (!containerRef.current) return;

      // Fix: clear container before initializing map
      containerRef.current.innerHTML = "";

      const map = L.map(containerRef.current, {
        center: [47.9185, 106.9177],
        zoom: 12,
        zoomControl: false,
      });

      L.control.zoom({ position: "topright" }).addTo(map);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
      }).addTo(map);

      const cluster = (L as any).markerClusterGroup({
        maxClusterRadius: 40,
        disableClusteringAtZoom: 16,
        showCoverageOnHover: false,
      });

      map.addLayer(cluster);

      mapRef.current = map;
      clusterRef.current = cluster;
    };

    init();

    return () => {
      cancelled = true;

      mapRef.current?.remove();
      mapRef.current = null;
      clusterRef.current = null;
      markersRef.current.clear();
      initializedRef.current = false;
    };
  }, []);

  const createIcon = (status: string) => {
    const L = LRef.current;
    if (!L) return;

    const color = status === "online" ? "#22c55e" : "#94a3b8";

    return L.divIcon({
      className: "vehicle-icon",
      html: `
        <div style="
          width: 34px;
          height: 34px;
          background: ${color};
          border-radius: 50%;
          border: 3px solid white;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 10px rgba(0,0,0,0.3);
        ">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
            <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2a3 3 0 0 0 6 0h6a3 3 0 0 0 6 0h2v-5l-3-4zM6 18.5A1.5 1.5 0 1 1 6 15a1.5 1.5 0 0 1 0 3zm12 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/>
          </svg>
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });
  };

  useEffect(() => {
    const L = LRef.current;
    const map = mapRef.current;
    const cluster = clusterRef.current;

    if (!L || !map || !cluster) return;

    const existing = markersRef.current;
    const incomingIds = new Set(vehicles.map((v) => v.id));

    existing.forEach((marker, id) => {
      if (!incomingIds.has(id)) {
        cluster.removeLayer(marker);
        existing.delete(id);
      }
    });

    vehicles.forEach((v) => {
      if (!v.latitude || !v.longitude) return;

      const existingMarker = existing.get(v.id);

      if (existingMarker) {
        existingMarker.setLatLng([v.latitude, v.longitude]);
        return;
      }

      const marker = L.marker([v.latitude, v.longitude], {
        icon: createIcon(v.status),
      });

      marker.on("click", () => onVehicleSelect(v.id));

      marker.bindPopup(`
        <div style="font-size:13px;">
          <b>${v.plateNumber}</b><br/>
          Speed: ${v.speed} km/h<br/>
          Status: ${v.status}
        </div>
      `);

      cluster.addLayer(marker);
      existing.set(v.id, marker);
    });
  }, [vehicles]);

  useEffect(() => {
    if (!selectedVehicleId) return;

    const map = mapRef.current;
    if (!map) return;

    const v = vehicles.find((x) => x.id === selectedVehicleId);
    if (!v) return;

    map.setView([v.latitude, v.longitude], 15, { animate: true });

    const marker = markersRef.current.get(selectedVehicleId);
    marker?.openPopup();
  }, [selectedVehicleId, vehicles]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", background: "#e0e7ef" }} ref={containerRef} className="w-full h-full">
      {/* Debug overlay: shows container size and vehicle count */}
      <div
        style={{
          position: "absolute",
          top: 8,
          left: 8,
          zIndex: 1000,
          background: "rgba(0,0,0,0.5)",
          color: "#fff",
          padding: "4px 8px",
          borderRadius: 4,
          fontSize: 12,
          pointerEvents: "none",
        }}
      >
        Map container debug<br />
        Size: <span id="map-debug-size"></span><br />
        Vehicles: {vehicles.length}
      </div>
      <script dangerouslySetInnerHTML={{
        __html: `
          setTimeout(function() {
            var el = document.getElementById('map-debug-size');
            if (el && containerRef && containerRef.current) {
              var rect = containerRef.current.getBoundingClientRect();
              el.textContent = Math.round(rect.width) + 'x' + Math.round(rect.height) + 'px';
            }
          }, 500);
        `
      }} />
    </div>
  );
}
