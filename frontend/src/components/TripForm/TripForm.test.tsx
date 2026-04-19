/**
 * TDD tests for TripForm component and its validation logic.
 */

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TripForm, { validateForm } from "./TripForm";
import type { TripFormValues } from "@/types";

// Mock LocationAutocomplete with a simple <input> + error text so TripForm tests
// focus on form validation logic rather than MUI Autocomplete internals in JSDOM.
jest.mock("@/components/LocationAutocomplete/LocationAutocomplete", () => ({
  __esModule: true,
  default: ({
    value,
    onChange,
    onBlur,
    inputTestId,
    label,
    disabled,
    error,
    helperText,
  }: {
    value: string;
    onChange: (v: string) => void;
    onBlur?: () => void;
    inputTestId?: string;
    label?: string;
    disabled?: boolean;
    error?: boolean;
    helperText?: string;
  }) => (
    <div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        data-testid={inputTestId}
        aria-label={label}
        disabled={disabled}
      />
      {error && helperText && <span role="alert">{helperText}</span>}
    </div>
  ),
}));

// ─── Validation unit tests (pure function) ────────────────────────────────────

describe("validateForm", () => {
  const valid: TripFormValues = {
    currentLocation: "Washington, DC",
    pickupLocation: "Richmond, VA",
    dropoffLocation: "Philadelphia, PA",
    currentCycleUsed: 10,
  };

  it("returns no errors for valid inputs", () => {
    expect(validateForm(valid)).toEqual({});
  });

  it("requires currentLocation", () => {
    const errs = validateForm({ ...valid, currentLocation: "" });
    expect(errs.currentLocation).toBeDefined();
  });

  it("requires pickupLocation", () => {
    const errs = validateForm({ ...valid, pickupLocation: "" });
    expect(errs.pickupLocation).toBeDefined();
  });

  it("requires dropoffLocation", () => {
    const errs = validateForm({ ...valid, dropoffLocation: "" });
    expect(errs.dropoffLocation).toBeDefined();
  });

  it("rejects currentCycleUsed when empty string", () => {
    const errs = validateForm({ ...valid, currentCycleUsed: "" });
    expect(errs.currentCycleUsed).toBeDefined();
  });

  it("rejects negative cycle hours", () => {
    const errs = validateForm({ ...valid, currentCycleUsed: -1 });
    expect(errs.currentCycleUsed).toBeDefined();
  });

  it("rejects cycle hours >= 70", () => {
    const errs = validateForm({ ...valid, currentCycleUsed: 70 });
    expect(errs.currentCycleUsed).toBeDefined();
  });

  it("accepts cycle hours of 0", () => {
    expect(validateForm({ ...valid, currentCycleUsed: 0 }).currentCycleUsed).toBeUndefined();
  });

  it("accepts cycle hours of 69.9", () => {
    expect(validateForm({ ...valid, currentCycleUsed: 69.9 }).currentCycleUsed).toBeUndefined();
  });

  it("rejects same pickup and current location", () => {
    const errs = validateForm({ ...valid, pickupLocation: "Washington, DC" });
    expect(errs.pickupLocation).toBeDefined();
  });

  it("rejects same dropoff and pickup location", () => {
    const errs = validateForm({ ...valid, dropoffLocation: "Richmond, VA" });
    expect(errs.dropoffLocation).toBeDefined();
  });

  it("comparison is case-insensitive", () => {
    const errs = validateForm({ ...valid, pickupLocation: "washington, dc" });
    expect(errs.pickupLocation).toBeDefined();
  });
});

// ─── Component integration tests ─────────────────────────────────────────────

const mockSubmit = jest.fn().mockResolvedValue(undefined);

function renderForm(props = {}) {
  return render(<TripForm onSubmit={mockSubmit} {...props} />);
}

describe("TripForm component", () => {
  beforeEach(() => mockSubmit.mockClear());

  it("renders all four input fields", () => {
    renderForm();
    expect(screen.getByTestId("input-current-location")).toBeInTheDocument();
    expect(screen.getByTestId("input-pickup-location")).toBeInTheDocument();
    expect(screen.getByTestId("input-dropoff-location")).toBeInTheDocument();
    expect(screen.getByTestId("input-cycle-used")).toBeInTheDocument();
  });

  it("renders the Generate button", () => {
    renderForm();
    expect(screen.getByTestId("btn-generate")).toBeInTheDocument();
  });

  it("shows validation errors when submitting empty form", async () => {
    renderForm();
    fireEvent.click(screen.getByTestId("btn-generate"));
    await waitFor(() => {
      expect(screen.getByText(/current location is required/i)).toBeInTheDocument();
    });
  });

  it("shows error when pickup matches current location", async () => {
    const user = userEvent.setup();
    renderForm();
    await user.type(screen.getByTestId("input-current-location"), "Washington, DC");
    await user.type(screen.getByTestId("input-pickup-location"), "Washington, DC");
    await user.type(screen.getByTestId("input-dropoff-location"), "Philadelphia, PA");
    await user.type(screen.getByTestId("input-cycle-used"), "10");
    fireEvent.click(screen.getByTestId("btn-generate"));
    await waitFor(() => {
      expect(screen.getByText(/must differ from current/i)).toBeInTheDocument();
    });
  });

  it("does not call onSubmit when form is invalid", async () => {
    renderForm();
    fireEvent.click(screen.getByTestId("btn-generate"));
    await waitFor(() => {
      expect(mockSubmit).not.toHaveBeenCalled();
    });
  });

  it("calls onSubmit with correct values when form is valid", async () => {
    const user = userEvent.setup();
    renderForm();
    await user.type(screen.getByTestId("input-current-location"), "Washington, DC");
    await user.type(screen.getByTestId("input-pickup-location"), "Richmond, VA");
    await user.type(screen.getByTestId("input-dropoff-location"), "Philadelphia, PA");
    await user.type(screen.getByTestId("input-cycle-used"), "10");
    fireEvent.click(screen.getByTestId("btn-generate"));
    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          currentLocation: "Washington, DC",
          pickupLocation: "Richmond, VA",
          dropoffLocation: "Philadelphia, PA",
        })
      );
    });
  });

  it("disables inputs while loading", () => {
    renderForm({ loading: true });
    expect(screen.getByTestId("input-current-location")).toBeDisabled();
    expect(screen.getByTestId("input-pickup-location")).toBeDisabled();
    expect(screen.getByTestId("btn-generate")).toBeDisabled();
  });

  it("shows spinner when loading", () => {
    renderForm({ loading: true });
    // CircularProgress replaces button text
    expect(screen.queryByText("Generate")).not.toBeInTheDocument();
    // There can be multiple progressbars (autocomplete searching + button spinner)
    expect(screen.getAllByRole("progressbar").length).toBeGreaterThanOrEqual(1);
  });

  it("shows inline error on blur for empty field", async () => {
    const user = userEvent.setup();
    renderForm();
    await user.click(screen.getByTestId("input-current-location"));
    await user.tab(); // blur
    await waitFor(() => {
      expect(screen.getByText(/current location is required/i)).toBeInTheDocument();
    });
  });
});
