/**
 * TDD tests for ELDLogSheet and ELDLogCanvas components.
 */

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import ELDLogSheet from "./ELDLogSheet";
import type { DayLog } from "@/types";

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const makeDay = (overrides: Partial<DayLog> = {}): DayLog => ({
  day_index: 0,
  total_miles: 350,
  time_blocks: [
    { status: "off_duty", start_hour: 0, end_hour: 8, label: "" },
    { status: "on_duty_not_driving", start_hour: 8, end_hour: 8.5, label: "Pre-trip: Washington, DC" },
    { status: "driving", start_hour: 8.5, end_hour: 16.5, label: "" },
    { status: "on_duty_not_driving", start_hour: 16.5, end_hour: 17.5, label: "Pickup: Richmond, VA" },
    { status: "driving", start_hour: 17.5, end_hour: 21, label: "" },
    { status: "on_duty_not_driving", start_hour: 21, end_hour: 22, label: "Dropoff: Philadelphia, PA" },
    { status: "on_duty_not_driving", start_hour: 22, end_hour: 23, label: "Post-trip: Philadelphia, PA" },
    { status: "off_duty", start_hour: 23, end_hour: 24, label: "" },
  ],
  remarks: [
    { hour: 8, location: "Washington, DC" },
    { hour: 16.5, location: "Richmond, VA" },
    { hour: 21, location: "Philadelphia, PA" },
  ],
  total_hours: {
    off_duty: 9,
    sleeper_berth: 0,
    driving: 11.5,
    on_duty_not_driving: 3.5,
  },
  ...overrides,
});

const MULTI_DAY: DayLog[] = [
  makeDay({ day_index: 0 }),
  makeDay({
    day_index: 1,
    total_miles: 0,
    time_blocks: [
      { status: "sleeper_berth", start_hour: 0, end_hour: 7, label: "Mandatory rest" },
      { status: "off_duty", start_hour: 7, end_hour: 10, label: "Rest" },
      { status: "driving", start_hour: 10, end_hour: 21, label: "" },
      { status: "off_duty", start_hour: 21, end_hour: 24, label: "" },
    ],
    remarks: [{ hour: 10, location: "Baltimore, MD" }],
    total_hours: { off_duty: 6, sleeper_berth: 7, driving: 11, on_duty_not_driving: 0 },
  }),
];

// ─── ELDLogSheet tests ────────────────────────────────────────────────────────

describe("ELDLogSheet", () => {
  it("renders nothing meaningful when logs array is empty", () => {
    render(<ELDLogSheet logs={[]} />);
    expect(screen.getByText(/no log data/i)).toBeInTheDocument();
  });

  it("renders one tab per day", () => {
    render(<ELDLogSheet logs={MULTI_DAY} />);
    expect(screen.getByTestId("tab-day-1")).toBeInTheDocument();
    expect(screen.getByTestId("tab-day-2")).toBeInTheDocument();
  });

  it("shows log sheet for day 1 by default", () => {
    render(<ELDLogSheet logs={MULTI_DAY} />);
    expect(screen.getByTestId("log-sheet-day-1")).toBeInTheDocument();
  });

  it("switches to day 2 when tab is clicked", () => {
    render(<ELDLogSheet logs={MULTI_DAY} />);
    fireEvent.click(screen.getByTestId("tab-day-2"));
    expect(screen.getByTestId("log-sheet-day-2")).toBeInTheDocument();
  });

  it("renders a canvas for the active day", () => {
    render(<ELDLogSheet logs={[makeDay()]} />);
    expect(screen.getByTestId("eld-canvas")).toBeInTheDocument();
  });

  it("shows driving hours chip", () => {
    render(<ELDLogSheet logs={[makeDay()]} />);
    expect(screen.getByText(/driving 11\.5h/i)).toBeInTheDocument();
  });

  it("shows off duty hours chip", () => {
    render(<ELDLogSheet logs={[makeDay()]} />);
    expect(screen.getByText(/off duty 9\.0h/i)).toBeInTheDocument();
  });

  it("shows sleeper berth hours chip", () => {
    render(<ELDLogSheet logs={MULTI_DAY} />);
    fireEvent.click(screen.getByTestId("tab-day-2"));
    expect(screen.getByText(/sleeper 7\.0h/i)).toBeInTheDocument();
  });

  it("shows on-duty not driving hours chip", () => {
    render(<ELDLogSheet logs={[makeDay()]} />);
    expect(screen.getByText(/on duty nd 3\.5h/i)).toBeInTheDocument();
  });

  it("shows total miles chip", () => {
    render(<ELDLogSheet logs={[makeDay()]} />);
    expect(screen.getByText(/350 mi/i)).toBeInTheDocument();
  });

  it("renders download button", () => {
    render(<ELDLogSheet logs={[makeDay()]} />);
    expect(screen.getByText(/download pdf/i)).toBeInTheDocument();
  });

  it("canvas has aria-label with day number", () => {
    render(<ELDLogSheet logs={[makeDay()]} />);
    const canvas = screen.getByTestId("eld-canvas");
    expect(canvas).toHaveAttribute("aria-label", expect.stringMatching(/day 1/i));
  });
});

// ─── Time block logic tests ───────────────────────────────────────────────────

describe("ELDLogSheet — time block coverage", () => {
  it("handles a log with only off-duty blocks", () => {
    const offDayOnly = makeDay({
      time_blocks: [{ status: "off_duty", start_hour: 0, end_hour: 24, label: "" }],
      total_hours: { off_duty: 24, sleeper_berth: 0, driving: 0, on_duty_not_driving: 0 },
    });
    render(<ELDLogSheet logs={[offDayOnly]} />);
    expect(screen.getByTestId("eld-canvas")).toBeInTheDocument();
  });

  it("handles a log with sleeper berth and off-duty rest", () => {
    const restDay = makeDay({
      time_blocks: [
        { status: "sleeper_berth", start_hour: 0, end_hour: 7, label: "" },
        { status: "off_duty", start_hour: 7, end_hour: 24, label: "" },
      ],
      total_hours: { off_duty: 17, sleeper_berth: 7, driving: 0, on_duty_not_driving: 0 },
    });
    render(<ELDLogSheet logs={[restDay]} />);
    expect(screen.getByTestId("eld-canvas")).toBeInTheDocument();
  });
});
