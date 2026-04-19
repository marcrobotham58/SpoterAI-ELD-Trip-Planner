// Stub for react-leaflet in Jest
import React from "react";

export const MapContainer = ({ children }: { children?: React.ReactNode }) => (
  <div data-testid="map-container">{children}</div>
);
export const TileLayer = () => null;
export const Marker = ({ children }: { children?: React.ReactNode }) => (
  <div data-testid="marker">{children}</div>
);
export const Popup = ({ children }: { children?: React.ReactNode }) => (
  <div>{children}</div>
);
export const Polyline = () => null;
export const useMap = () => ({ fitBounds: jest.fn(), setView: jest.fn() });
