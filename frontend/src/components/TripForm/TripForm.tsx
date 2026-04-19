"use client";

import React, { useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  InputAdornment,
  Stack,
  TextField,
} from "@mui/material";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import LocationAutocomplete from "@/components/LocationAutocomplete/LocationAutocomplete";
import type { TripFormValues } from "@/types";

// ─── Validation ───────────────────────────────────────────────────────────────

interface FormErrors {
  currentLocation?: string;
  pickupLocation?: string;
  dropoffLocation?: string;
  currentCycleUsed?: string;
}

export function validateForm(values: TripFormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.currentLocation.trim())
    errors.currentLocation = "Current location is required.";
  if (!values.pickupLocation.trim())
    errors.pickupLocation = "Pickup location is required.";
  if (!values.dropoffLocation.trim())
    errors.dropoffLocation = "Drop-off location is required.";

  if (
    values.currentLocation.trim() &&
    values.pickupLocation.trim() &&
    values.currentLocation.trim().toLowerCase() === values.pickupLocation.trim().toLowerCase()
  ) errors.pickupLocation = "Pickup location must differ from current location.";

  if (
    values.pickupLocation.trim() &&
    values.dropoffLocation.trim() &&
    values.pickupLocation.trim().toLowerCase() === values.dropoffLocation.trim().toLowerCase()
  ) errors.dropoffLocation = "Drop-off location must differ from pickup location.";

  const cycleNum = Number(values.currentCycleUsed);
  if (values.currentCycleUsed === "" || values.currentCycleUsed === undefined) {
    errors.currentCycleUsed = "Current cycle used (Hrs) is required.";
  } else if (isNaN(cycleNum)) {
    errors.currentCycleUsed = "Must be a valid number.";
  } else if (cycleNum < 0) {
    errors.currentCycleUsed = "Cannot be negative.";
  } else if (cycleNum >= 70) {
    errors.currentCycleUsed = "Cannot be 70 or more (cycle limit reached).";
  }

  return errors;
}

// ─── Component ────────────────────────────────────────────────────────────────

interface TripFormProps {
  onSubmit: (values: TripFormValues) => Promise<void>;
  loading?: boolean;
}

const INITIAL: TripFormValues = {
  currentLocation: "",
  pickupLocation: "",
  dropoffLocation: "",
  currentCycleUsed: "",
};

export default function TripForm({ onSubmit, loading = false }: TripFormProps) {
  const [values, setValues] = useState<TripFormValues>(INITIAL);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const setField = (field: keyof TripFormValues) => (val: string) => {
    const next = { ...values, [field]: val };
    setValues(next);
    if (touched[field]) setErrors(validateForm(next));
  };

  const blurField = (field: keyof TripFormValues) => () => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validateForm(values));
  };

  const handleCycleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setField("currentCycleUsed")(e.target.value);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const allTouched = Object.fromEntries(Object.keys(values).map((k) => [k, true]));
    setTouched(allTouched);
    const errs = validateForm(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    await onSubmit(values);
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Stack spacing={2}>
        {/* Current Location — with geolocation button */}
        <LocationAutocomplete
          label="Current Location"
          placeholder="e.g. Washington, DC"
          value={values.currentLocation}
          onChange={setField("currentLocation")}
          onBlur={blurField("currentLocation")}
          error={!!errors.currentLocation}
          helperText={errors.currentLocation}
          disabled={loading}
          showGeolocate
          startAdornment={<MyLocationIcon fontSize="small" color="action" />}
          inputTestId="input-current-location"
        />

        {/* Pickup Location */}
        <LocationAutocomplete
          label="Pickup Location"
          placeholder="e.g. Richmond, VA"
          value={values.pickupLocation}
          onChange={setField("pickupLocation")}
          onBlur={blurField("pickupLocation")}
          error={!!errors.pickupLocation}
          helperText={errors.pickupLocation}
          disabled={loading}
          startAdornment={<LocalShippingIcon fontSize="small" color="action" />}
          inputTestId="input-pickup-location"
        />

        {/* Drop-Off Location */}
        <LocationAutocomplete
          label="Drop-Off Location"
          placeholder="e.g. Philadelphia, PA"
          value={values.dropoffLocation}
          onChange={setField("dropoffLocation")}
          onBlur={blurField("dropoffLocation")}
          error={!!errors.dropoffLocation}
          helperText={errors.dropoffLocation}
          disabled={loading}
          startAdornment={<LocationOnIcon fontSize="small" color="action" />}
          inputTestId="input-dropoff-location"
        />

        {/* Current Cycle Used */}
        <TextField
          label="Current Cycle Used (Hrs)"
          placeholder="0 – 69.9"
          type="number"
          value={values.currentCycleUsed}
          onChange={handleCycleChange}
          onBlur={blurField("currentCycleUsed")}
          error={!!errors.currentCycleUsed}
          helperText={
            errors.currentCycleUsed ??
            "Hours used in the current 8-day cycle (70-hr limit)"
          }
          disabled={loading}
          slotProps={{
            htmlInput: { min: 0, max: 69.9, step: 0.5, "data-testid": "input-cycle-used" },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <AccessTimeIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            },
          }}
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={loading}
          data-testid="btn-generate"
          sx={{ mt: 1, py: 1.5, fontSize: "1rem" }}
        >
          {loading ? <CircularProgress size={22} color="inherit" /> : "Generate"}
        </Button>
      </Stack>
    </Box>
  );
}
