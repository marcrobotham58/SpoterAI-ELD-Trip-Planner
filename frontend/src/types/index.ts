// ─── Input ───────────────────────────────────────────────────────────────────

export interface TripFormValues {
  currentLocation: string;
  pickupLocation: string;
  dropoffLocation: string;
  currentCycleUsed: number | string;
}

// ─── Route / Map ─────────────────────────────────────────────────────────────

export type WaypointType = "start" | "pickup" | "dropoff" | "fuel_stop" | "rest_stop";

export interface Waypoint {
  type: WaypointType;
  location: string;
  short_name: string;
  coords: { lat: number; lng: number };
  mile_marker?: number;
}

export interface RouteGeometry {
  type: "LineString";
  coordinates: [number, number][]; // [lng, lat] per GeoJSON spec
}

export interface Route {
  waypoints: Waypoint[];
  total_distance_miles: number;
  total_drive_time_hours: number;
  geometry: RouteGeometry;
}

// ─── ELD Log ─────────────────────────────────────────────────────────────────

export type HosStatus = "off_duty" | "sleeper_berth" | "driving" | "on_duty_not_driving";

export interface TimeBlock {
  status: HosStatus;
  start_hour: number; // 0–24
  end_hour: number;
  label: string;
}

export interface Remark {
  hour: number;
  location: string;
}

export interface TotalHours {
  off_duty: number;
  sleeper_berth: number;
  driving: number;
  on_duty_not_driving: number;
}

export interface DayLog {
  day_index: number;
  time_blocks: TimeBlock[];
  total_miles: number;
  remarks: Remark[];
  total_hours: TotalHours;
}

// ─── API Response ─────────────────────────────────────────────────────────────

export interface TripPlanResponse {
  route: Route;
  eld_logs: DayLog[];
}

export interface ApiError {
  errors: Record<string, string | string[]>;
}
