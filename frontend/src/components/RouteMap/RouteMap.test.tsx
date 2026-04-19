/**
 * TDD tests for the RouteMap component.
 * Leaflet is stubbed via src/__mocks__/react-leaflet.tsx.
 */

jest.mock("./RouteMapClient", () => {
  const React = require("react");
  return {
    __esModule: true,
    default: function RouteMapClientStub() {
      return React.createElement("div", { "data-testid": "map-container" });
    },
  };
});

import React from "react";
import { render, screen } from "@testing-library/react";
import RouteMap from "./RouteMap";
import type { Route } from "@/types";

const MOCK_ROUTE: Route = {
  waypoints: [
    { type: "start", location: "Washington, DC, USA", short_name: "Washington, DC", coords: { lat: 38.9072, lng: -77.0369 } },
    { type: "fuel_stop", location: "Fuel Stop — Mile 500", short_name: "Fuel Stop (Mile 500)", coords: { lat: 38.5, lng: -76.0 }, mile_marker: 500 },
    { type: "pickup", location: "Richmond, VA, USA", short_name: "Richmond, VA", coords: { lat: 37.5407, lng: -77.4360 } },
    { type: "dropoff", location: "Philadelphia, PA, USA", short_name: "Philadelphia, PA", coords: { lat: 39.9526, lng: -75.1652 } },
  ],
  total_distance_miles: 350,
  total_drive_time_hours: 5.5,
  geometry: {
    type: "LineString",
    coordinates: [[-77.0369, 38.9072], [-75.1652, 39.9526]],
  },
};

/** Renders RouteMap; dynamic chunk is satisfied by the RouteMapClient jest.mock above. */
function renderRouteMap(route: Route = MOCK_ROUTE) {
  return render(<RouteMap route={route} />);
}

describe("RouteMap", () => {
  it("renders the map container", () => {
    renderRouteMap();
    expect(screen.getByTestId("route-map")).toBeInTheDocument();
  });

  it("displays total distance", () => {
    renderRouteMap();
    expect(screen.getByText(/350/)).toBeInTheDocument();
  });

  it("displays total drive time", () => {
    renderRouteMap();
    expect(screen.getByText(/5\.5/)).toBeInTheDocument();
  });

  it("renders stop chips for each waypoint", () => {
    renderRouteMap();
    expect(screen.getByText("Washington, DC")).toBeInTheDocument();
    expect(screen.getByText("Richmond, VA")).toBeInTheDocument();
    expect(screen.getByText("Philadelphia, PA")).toBeInTheDocument();
    expect(screen.getByText("Fuel Stop (Mile 500)")).toBeInTheDocument();
  });

  it("renders leaflet MapContainer stub", () => {
    renderRouteMap();
    expect(screen.getByTestId("route-map")).toBeInTheDocument();
    expect(screen.getByTestId("map-container")).toBeInTheDocument();
  });
});
