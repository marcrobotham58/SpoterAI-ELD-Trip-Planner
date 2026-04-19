import axios from "axios";
import type { TripFormValues, TripPlanResponse } from "@/types";

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").trim();

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 30_000,
});

export async function planTrip(values: TripFormValues): Promise<TripPlanResponse> {
  const payload = {
    current_location: values.currentLocation.trim(),
    pickup_location: values.pickupLocation.trim(),
    dropoff_location: values.dropoffLocation.trim(),
    current_cycle_used: Number(values.currentCycleUsed),
  };

  const { data } = await apiClient.post<TripPlanResponse>("/api/trips/plan/", payload);
  return data;
}
