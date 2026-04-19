/**
 * TDD tests for useTripPlanner hook.
 */

import { renderHook, act } from "@testing-library/react";
import { useTripPlanner } from "./useTripPlanner";
import * as tripApi from "@/api/tripApi";
import type { TripFormValues, TripPlanResponse } from "@/types";

jest.mock("@/api/tripApi");

const VALID_INPUT: TripFormValues = {
  currentLocation: "Washington, DC",
  pickupLocation: "Richmond, VA",
  dropoffLocation: "Philadelphia, PA",
  currentCycleUsed: 10,
};

const MOCK_RESPONSE: TripPlanResponse = {
  route: {
    waypoints: [
      { type: "start", location: "Washington, DC", short_name: "Washington, DC", coords: { lat: 38.9, lng: -77.0 } },
      { type: "pickup", location: "Richmond, VA", short_name: "Richmond, VA", coords: { lat: 37.5, lng: -77.4 } },
      { type: "dropoff", location: "Philadelphia, PA", short_name: "Philadelphia, PA", coords: { lat: 39.9, lng: -75.2 } },
    ],
    total_distance_miles: 350,
    total_drive_time_hours: 5.5,
    geometry: { type: "LineString", coordinates: [[-77.0, 38.9], [-75.2, 39.9]] },
  },
  eld_logs: [
    {
      day_index: 0,
      total_miles: 350,
      time_blocks: [{ status: "driving", start_hour: 8, end_hour: 14, label: "" }],
      remarks: [],
      total_hours: { off_duty: 18, sleeper_berth: 0, driving: 6, on_duty_not_driving: 0 },
    },
  ],
};

describe("useTripPlanner", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("starts with loading=false, result=null, error=null", () => {
    const { result } = renderHook(() => useTripPlanner());
    expect(result.current.loading).toBe(false);
    expect(result.current.result).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("sets loading=true during request", async () => {
    let resolveFn!: (v: TripPlanResponse) => void;
    (tripApi.planTrip as jest.Mock).mockReturnValue(
      new Promise<TripPlanResponse>((res) => { resolveFn = res; })
    );

    const { result } = renderHook(() => useTripPlanner());
    act(() => { result.current.submit(VALID_INPUT); });
    expect(result.current.loading).toBe(true);

    await act(async () => { resolveFn(MOCK_RESPONSE); });
    expect(result.current.loading).toBe(false);
  });

  it("sets result on success", async () => {
    (tripApi.planTrip as jest.Mock).mockResolvedValue(MOCK_RESPONSE);
    const { result } = renderHook(() => useTripPlanner());
    await act(async () => { await result.current.submit(VALID_INPUT); });
    expect(result.current.result).toEqual(MOCK_RESPONSE);
    expect(result.current.error).toBeNull();
  });

  it("sets error on failure", async () => {
    (tripApi.planTrip as jest.Mock).mockRejectedValue(new Error("network error"));
    const { result } = renderHook(() => useTripPlanner());
    await act(async () => { await result.current.submit(VALID_INPUT); });
    expect(result.current.error).toMatch(/network error/i);
    expect(result.current.result).toBeNull();
  });

  it("parses API error response body", async () => {
    const apiError = {
      response: {
        data: {
          errors: { geocoding: "Address not found: 'zzz'" },
        },
      },
    };
    (tripApi.planTrip as jest.Mock).mockRejectedValue(apiError);
    const { result } = renderHook(() => useTripPlanner());
    await act(async () => { await result.current.submit(VALID_INPUT); });
    expect(result.current.error).toMatch(/address not found/i);
  });

  it("clears previous result before new request", async () => {
    (tripApi.planTrip as jest.Mock).mockResolvedValue(MOCK_RESPONSE);
    const { result } = renderHook(() => useTripPlanner());

    await act(async () => { await result.current.submit(VALID_INPUT); });
    expect(result.current.result).not.toBeNull();

    (tripApi.planTrip as jest.Mock).mockRejectedValue(new Error("fail"));
    await act(async () => { await result.current.submit(VALID_INPUT); });
    expect(result.current.result).toBeNull();
  });

  it("reset() clears result and error", async () => {
    (tripApi.planTrip as jest.Mock).mockResolvedValue(MOCK_RESPONSE);
    const { result } = renderHook(() => useTripPlanner());
    await act(async () => { await result.current.submit(VALID_INPUT); });
    act(() => { result.current.reset(); });
    expect(result.current.result).toBeNull();
    expect(result.current.error).toBeNull();
  });
});
