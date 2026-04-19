"use client";

import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import type { Route, Waypoint } from "@/types";
import "leaflet/dist/leaflet.css";

// Fix default icon paths broken by webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Custom coloured dot icons
function makeIcon(color: string): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div style="
      width:16px;height:16px;border-radius:50%;
      background:${color};border:2px solid #fff;
      box-shadow:0 1px 4px rgba(0,0,0,0.4);
    "></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

const ICON_MAP: Record<string, L.DivIcon> = {
  start: makeIcon("#1565c0"),
  pickup: makeIcon("#2e7d32"),
  dropoff: makeIcon("#b71c1c"),
  fuel_stop: makeIcon("#e65100"),
  rest_stop: makeIcon("#6a1b9a"),
};

// Flyto / fitBounds after route loads
function BoundsAdjuster({ coords }: { coords: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (coords.length >= 2) {
      const bounds = L.latLngBounds(coords);
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [coords, map]);
  return null;
}

function waypointLabel(wp: Waypoint): string {
  const prefix: Record<string, string> = {
    start: "📍 Start",
    pickup: "📦 Pickup",
    dropoff: "🏁 Drop-off",
    fuel_stop: "⛽ Fuel Stop",
    rest_stop: "🛏 Rest Stop",
  };
  return `${prefix[wp.type] ?? wp.type}: ${wp.short_name}`;
}

interface RouteMapClientProps {
  route: Route;
}

export default function RouteMapClient({ route }: RouteMapClientProps) {
  // Convert GeoJSON [lng, lat] to Leaflet [lat, lng]
  const polylineCoords: [number, number][] = route.geometry.coordinates.map(
    ([lng, lat]) => [lat, lng]
  );

  const center: [number, number] =
    polylineCoords.length > 0
      ? polylineCoords[Math.floor(polylineCoords.length / 2)]
      : [39.5, -77.0];

  return (
    <MapContainer
      center={center}
      zoom={7}
      style={{ height: "100%", width: "100%", borderRadius: 8 }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Route polyline */}
      <Polyline positions={polylineCoords} color="#1565c0" weight={4} opacity={0.8} />

      {/* Waypoint markers */}
      {route.waypoints.map((wp, i) => (
        <Marker
          key={i}
          position={[wp.coords.lat, wp.coords.lng]}
          icon={ICON_MAP[wp.type] ?? ICON_MAP.start}
        >
          <Popup>
            <strong>{waypointLabel(wp)}</strong>
            <br />
            <span style={{ fontSize: "0.8rem", color: "#555" }}>{wp.location}</span>
          </Popup>
        </Marker>
      ))}

      <BoundsAdjuster coords={polylineCoords} />
    </MapContainer>
  );
}
