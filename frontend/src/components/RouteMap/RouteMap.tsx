"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Box, Skeleton, Typography } from "@mui/material";
import type { Route, Waypoint } from "@/types";

// Leaflet must be loaded client-side only (no SSR)
const RouteMapClient = dynamic(() => import("./RouteMapClient"), {
  ssr: false,
  loading: () => (
    <Skeleton variant="rectangular" width="100%" height="100%" sx={{ borderRadius: 2 }} />
  ),
});

// ─── Legend ──────────────────────────────────────────────────────────────────

const LEGEND_ITEMS = [
  { color: "#1565c0", label: "Start" },
  { color: "#2e7d32", label: "Pickup" },
  { color: "#b71c1c", label: "Drop-off" },
  { color: "#e65100", label: "Fuel Stop" },
  { color: "#6a1b9a", label: "Rest Stop" },
];

// ─── Stop info strip ─────────────────────────────────────────────────────────

function StopStrip({ waypoints }: { waypoints: Waypoint[] }) {
  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
      {waypoints.map((wp, i) => {
        const colorMap: Record<string, string> = {
          start: "#1565c0",
          pickup: "#2e7d32",
          dropoff: "#b71c1c",
          fuel_stop: "#e65100",
          rest_stop: "#6a1b9a",
        };
        return (
          <Box
            key={i}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              px: 1,
              py: 0.25,
              borderRadius: 2,
              bgcolor: `${colorMap[wp.type]}18`,
              border: `1px solid ${colorMap[wp.type]}55`,
            }}
          >
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: colorMap[wp.type],
              }}
            />
            <Typography variant="caption" sx={{ color: colorMap[wp.type], fontWeight: 600 }}>
              {wp.short_name}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}

// ─── Main export ─────────────────────────────────────────────────────────────

interface RouteMapProps {
  route: Route;
  height?: number | string;
}

export default function RouteMap({ route, height = 420 }: RouteMapProps) {
  return (
    <Box>
      {/* Map */}
      <Box
        data-testid="route-map"
        sx={{ height, width: "100%", borderRadius: 2, overflow: "hidden" }}
      >
        <RouteMapClient route={route} />
      </Box>

      {/* Stop chips */}
      <StopStrip waypoints={route.waypoints} />

      {/* Summary */}
      <Box sx={{ mt: 1, display: "flex", gap: 3 }}>
        <Typography variant="body2" color="text.secondary">
          <strong>{route.total_distance_miles.toFixed(0)}</strong> miles total
        </Typography>
        <Typography variant="body2" color="text.secondary">
          <strong>{route.total_drive_time_hours.toFixed(1)}</strong> hrs drive time
        </Typography>
      </Box>
    </Box>
  );
}
