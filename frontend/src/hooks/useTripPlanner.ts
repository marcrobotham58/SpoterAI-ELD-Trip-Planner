"use client";

import { useState } from "react";
import { planTrip } from "@/api/tripApi";
import type { TripFormValues, TripPlanResponse } from "@/types";

interface UseTripPlannerResult {
  loading: boolean;
  result: TripPlanResponse | null;
  error: string | null;
  submit: (values: TripFormValues) => Promise<void>;
  reset: () => void;
}

export function useTripPlanner(): UseTripPlannerResult {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TripPlanResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (values: TripFormValues) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await planTrip(values);
      setResult(data);
    } catch (err: any) {
      const detail =
        err?.response?.data?.errors
          ? Object.values(err.response.data.errors).flat().join(" ")
          : err?.message ?? "An unexpected error occurred.";
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError(null);
  };

  return { loading, result, error, submit, reset };
}
