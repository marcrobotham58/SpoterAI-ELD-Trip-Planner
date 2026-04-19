"use client";

import React, { useRef, useState, useCallback, type ReactNode } from "react";
import {
  Autocomplete,
  CircularProgress,
  IconButton,
  InputAdornment,
  TextField,
  Tooltip,
} from "@mui/material";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import type { NominatimSuggestion } from "@/api/nominatimApi";
import { searchAddress, reverseGeocode } from "@/api/nominatimApi";

interface LocationAutocompleteProps {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: boolean;
  helperText?: string;
  disabled?: boolean;
  /** Show the "Use my location" geolocate button */
  showGeolocate?: boolean;
  startAdornment?: React.ReactNode;
  inputTestId?: string;
}

export default function LocationAutocomplete({
  label,
  placeholder,
  value,
  onChange,
  onBlur,
  error,
  helperText,
  disabled,
  showGeolocate = false,
  startAdornment,
  inputTestId,
}: LocationAutocompleteProps) {
  const [options, setOptions] = useState<NominatimSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [geolocating, setGeolocating] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced Nominatim search when the user types
  const handleInputChange = useCallback(
    (_: React.SyntheticEvent, newVal: string) => {
      onChange(newVal);
      if (timer.current) clearTimeout(timer.current);
      if (!newVal.trim() || newVal.length < 3) { setOptions([]); return; }
      timer.current = setTimeout(async () => {
        setSearching(true);
        try {
          const results = await searchAddress(newVal);
          setOptions(results);
        } finally {
          setSearching(false);
        }
      }, 500);
    },
    [onChange]
  );

  // When user picks a suggestion from the dropdown
  const handleChange = useCallback(
    (_: React.SyntheticEvent, newVal: NominatimSuggestion | string | null) => {
      if (!newVal) return;
      const text = typeof newVal === "string" ? newVal : newVal.display_name;
      onChange(text);
      setOptions([]);
    },
    [onChange]
  );

  // Geolocate button handler
  const handleGeolocate = async () => {
    if (!navigator.geolocation) return;
    setGeolocating(true);
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10_000 })
      );
      const address = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
      onChange(address);
      setOptions([]);
    } catch {
      // User denied or timed out — silently ignore
    } finally {
      setGeolocating(false);
    }
  };

  const isLoading = searching || geolocating;

  return (
    <Autocomplete
      freeSolo
      options={options}
      getOptionLabel={(opt) =>
        typeof opt === "string" ? opt : opt.display_name
      }
      filterOptions={(x) => x} // server-side filtering — disable client-side
      inputValue={value}
      onInputChange={handleInputChange}
      onChange={handleChange}
      loading={searching}
      disabled={disabled || geolocating}
      renderInput={(params) => {
        // MUI v9 Autocomplete passes refs and aria attrs via params.slotProps.
        // Spread {…params} first so Autocomplete's internal refs reach the DOM,
        // then extend slotProps with our custom attributes and adornments.
        const existingInputSlot = (params.slotProps?.input ?? {}) as Record<string, unknown>;
        return (
          <TextField
            {...params}
            label={label}
            placeholder={placeholder}
            onBlur={onBlur}
            error={error}
            helperText={helperText}
            slotProps={{
              ...params.slotProps,
              htmlInput: {
                ...(params.slotProps?.htmlInput ?? {}),
                "data-testid": inputTestId,
              },
              input: {
                ...existingInputSlot,
                startAdornment: startAdornment ? (
                  <InputAdornment position="start">{startAdornment}</InputAdornment>
                ) : undefined,
                endAdornment: (
                  <>
                    {isLoading && <CircularProgress size={16} sx={{ mr: 0.5 }} />}
                    {showGeolocate && !isLoading && (
                      <Tooltip title="Use my current location">
                        <IconButton
                          size="small"
                          onClick={handleGeolocate}
                          disabled={disabled}
                          aria-label="Use my current location"
                        >
                          <MyLocationIcon fontSize="small" color="action" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {existingInputSlot.endAdornment as ReactNode}
                  </>
                ),
              },
            }}
          />
        );
      }}
    />
  );
}
