"use client";

/**
 * Renders a single Driver's Daily Log sheet onto an HTML Canvas,
 * matching the FMCSA standard paper format.
 *
 * Layout (1000 × 480 px canvas):
 *   8–163   : header — title, three-column date/miles/vehicle, carrier, office
 *   165–189 : hour-label ruler row
 *   189–301 : grid — 4 status rows × 28 px; full-height 15-min sub-lines
 *   306–480 : remarks ruler, city labels, Pro/Shipping input line, notes line
 */

import React, { useEffect, useRef } from "react";
import type { DayLog, TimeBlock, HosStatus } from "@/types";

// ─── Layout constants ─────────────────────────────────────────────────────────

const W = 1000;
const H = 480;

const GRID_LEFT = 148;   // x where timeline starts
const GRID_RIGHT = 920;  // x where timeline ends
const GRID_W = GRID_RIGHT - GRID_LEFT; // 772 px for 24 hours
const HOUR_W = GRID_W / 24;            // px per hour ≈ 32.17

const HDR_TOP = 8;
const HDR_H = 152; // header height → header runs 8–160

const RULER_Y = HDR_TOP + HDR_H + 3; // 163 — top of hour-label ruler
const RULER_H = 26;                   // ruler height

const ROW_Y = RULER_Y + RULER_H;     // 189 — top of first status row
const ROW_H = 28;                     // height of each status row (taller for breathing room)

const STATUS_ROWS: { status: HosStatus; label: string }[] = [
  { status: "off_duty",           label: "Off\nDuty" },
  { status: "sleeper_berth",      label: "Sleeper\nBerth" },
  { status: "driving",            label: "Driving" },
  { status: "on_duty_not_driving",label: "On Duty\n(Not\nDriving)" },
];

const GRID_BOTTOM = ROW_Y + STATUS_ROWS.length * ROW_H; // 301

// Remarks section
const REM_RULER_Y = GRID_BOTTOM + 8;  // 309 — top of remarks timeline ruler
const REM_CITIES_H = 46;              // vertical space for angled city labels
const REM_FIELD1_LINE  = REM_RULER_Y + REM_CITIES_H + 20; // underline for Pro/Shipping
const REM_FIELD1_LABEL = REM_FIELD1_LINE + 13;             // caption below

// Header column boundaries for Date | Miles | Vehicle#
const COL1_X   = 6;
const COL1_END  = 390;
const COL2_X   = 396;
const COL2_END  = 672;
const COL3_X   = 678;
const COL3_END  = W - 6;

// y positions for the three-column row
const COL_VAL_Y   = HDR_TOP + 55; // value text
const COL_LINE_Y  = HDR_TOP + 62; // underline
const COL_LBL_Y   = HDR_TOP + 74; // caption label

const STATUS_COLORS: Record<HosStatus, string> = {
  off_duty:            "#1976d2",
  sleeper_berth:       "#7b1fa2",
  driving:             "#2e7d32",
  on_duty_not_driving: "#e65100",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function xForHour(h: number): number {
  return GRID_LEFT + h * HOUR_W;
}

function rowCenterY(rowIndex: number): number {
  return ROW_Y + rowIndex * ROW_H + ROW_H / 2;
}

function statusRowIndex(status: HosStatus): number {
  return STATUS_ROWS.findIndex((r) => r.status === status);
}

function formatHour(h: number): string {
  if (h === 0 || h === 24) return "Midnight";
  if (h === 12) return "Noon";
  return String(h);
}

// Draw a horizontal underline + caption label (reusable)
function drawInputLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  lineY: number,
  labelY: number,
  caption: string,
  align: "left" | "right" = "left"
) {
  ctx.strokeStyle = "#888";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x1, lineY);
  ctx.lineTo(x2, lineY);
  ctx.stroke();

  ctx.font = "7.5px Arial";
  ctx.fillStyle = "#555";
  ctx.textAlign = align;
  ctx.fillText(caption, align === "left" ? x1 : x2, labelY);
}

// ─── Draw: header ─────────────────────────────────────────────────────────────

function drawHeader(ctx: CanvasRenderingContext2D, log: DayLog, date: string) {
  // White background + outer border
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#222";
  ctx.lineWidth = 1;
  ctx.strokeRect(1, 1, W - 2, H - 2);

  // ── Title row ───────────────────────────────────────────────────────────────
  ctx.font = "bold 12px Arial";
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.fillText("DRIVER'S DAILY LOG", W / 2, HDR_TOP + 18);
  ctx.font = "8.5px Arial";
  ctx.fillStyle = "#333";
  ctx.fillText("(ONE CALENDAR DAY — 24 HOURS)", W / 2, HDR_TOP + 30);

  ctx.textAlign = "left";
  ctx.font = "7.5px Arial";
  ctx.fillStyle = "#555";
  ctx.fillText("U.S. DEPARTMENT OF TRANSPORTATION", 6, HDR_TOP + 13);

  // ── Three-column row: Date | Total Miles | Vehicle Numbers ──────────────────
  // Column 1 — Date
  ctx.font = "bold 13px Arial";
  ctx.fillStyle = "#000";
  ctx.textAlign = "left";
  ctx.fillText(date, COL1_X, COL_VAL_Y);
  drawInputLine(ctx, COL1_X, COL1_END, COL_LINE_Y, COL_LBL_Y, "(MONTH)  (DAY)  (YEAR)");

  // Column 2 — Total Miles
  ctx.font = "bold 13px Arial";
  ctx.fillStyle = "#000";
  ctx.fillText(`${Math.round(log.total_miles)} mi`, COL2_X, COL_VAL_Y);
  drawInputLine(ctx, COL2_X, COL2_END, COL_LINE_Y, COL_LBL_Y, "(TOTAL MILES DRIVING TODAY)");

  // Column 3 — Vehicle Numbers (label same size as miles label; blank value line)
  drawInputLine(ctx, COL3_X, COL3_END, COL_LINE_Y, COL_LBL_Y, "VEHICLE NUMBERS — SHOW EACH UNIT");

  // ── Carrier & Signature row ──────────────────────────────────────────────────
  const CAR_LINE_Y = HDR_TOP + 104;
  const CAR_LBL_Y  = HDR_TOP + 116;
  drawInputLine(ctx, 6, W / 2 - 10, CAR_LINE_Y, CAR_LBL_Y, "(NAME OF CARRIER OR CARRIERS)");
  drawInputLine(ctx, W / 2 + 10, W - 6, CAR_LINE_Y, CAR_LBL_Y, "(DRIVER'S SIGNATURE IN FULL)", "right");

  // ── Main Office & Co-driver row ──────────────────────────────────────────────
  const OFF_LINE_Y = HDR_TOP + 138;
  const OFF_LBL_Y  = HDR_TOP + 150;
  drawInputLine(ctx, 6, W / 2 - 10, OFF_LINE_Y, OFF_LBL_Y, "(MAIN OFFICE ADDRESS)");
  drawInputLine(ctx, W / 2 + 10, W - 6, OFF_LINE_Y, OFF_LBL_Y, "(NAME OF CO-DRIVER)", "right");

  // ── "TOTAL HOURS" rotated label on the far right ────────────────────────────
  ctx.save();
  ctx.translate(W - 8, ROW_Y + (STATUS_ROWS.length * ROW_H) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = "center";
  ctx.font = "bold 8px Arial";
  ctx.fillStyle = "#000";
  ctx.fillText("TOTAL HOURS", 0, 0);
  ctx.restore();
}

// ─── Draw: grid ───────────────────────────────────────────────────────────────

function drawGrid(ctx: CanvasRenderingContext2D) {
  // ── White background for the status-rows area only ───────────────────────────
  ctx.fillStyle = "#fff";
  ctx.fillRect(GRID_LEFT, ROW_Y, GRID_W, STATUS_ROWS.length * ROW_H);

  // ── Thick outer border around the 4 status rows ──────────────────────────────
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(GRID_LEFT, ROW_Y, GRID_W, STATUS_ROWS.length * ROW_H);

  // ── Horizontal row separators ────────────────────────────────────────────────
  for (let i = 1; i < STATUS_ROWS.length; i++) {
    const y = ROW_Y + i * ROW_H;
    ctx.strokeStyle = "#000";
    ctx.lineWidth   = 1;
    ctx.beginPath();
    ctx.moveTo(GRID_LEFT, y);
    ctx.lineTo(GRID_RIGHT, y);
    ctx.stroke();
  }

  // ── Full-height hourly vertical lines (through all rows) ─────────────────────
  for (let h = 1; h < 24; h++) {
    const x       = xForHour(h);
    const isMajor = h === 12;
    ctx.strokeStyle = "#000";
    ctx.lineWidth   = isMajor ? 1.2 : 0.8;
    ctx.beginPath();
    ctx.moveTo(x, ROW_Y);
    ctx.lineTo(x, GRID_BOTTOM);
    ctx.stroke();
  }

  // ── Per-row 15-min tick marks from the top of each row downward ──────────────
  // :30 reaches ~55 % of row height; :15/:45 reach ~30 %
  for (let i = 0; i < STATUS_ROWS.length; i++) {
    const rowTop = ROW_Y + i * ROW_H;
    for (let h = 0; h < 24; h++) {
      const x = xForHour(h);
      for (let q = 1; q <= 3; q++) {
        const qx     = x + (q / 4) * HOUR_W;
        const isHalf = q === 2;
        const tickH  = isHalf ? ROW_H * 0.55 : ROW_H * 0.30;
        ctx.strokeStyle = "#000";
        ctx.lineWidth   = isHalf ? 0.8 : 0.6;
        ctx.beginPath();
        ctx.moveTo(qx, rowTop);
        ctx.lineTo(qx, rowTop + tickH);
        ctx.stroke();
      }
    }
  }

  // ── Hour labels just above the grid top border ───────────────────────────────
  for (let h = 0; h <= 24; h++) {
    const x       = xForHour(h);
    const isMajor = h === 0 || h === 12 || h === 24;
    const label   = formatHour(h);

    ctx.font      = isMajor ? "bold 8px Arial" : "7.5px Arial";
    ctx.fillStyle = "#000";
    ctx.textAlign = "center";
    ctx.fillText(label, x, ROW_Y - 5);

    // Short upward tick at each hour position
    ctx.strokeStyle = "#000";
    ctx.lineWidth   = isMajor ? 1.2 : 0.7;
    const tickLen   = isMajor ? 8 : 5;
    ctx.beginPath();
    ctx.moveTo(x, ROW_Y);
    ctx.lineTo(x, ROW_Y - tickLen);
    ctx.stroke();
  }

  // ── Row labels (left of grid, vertically centred) ────────────────────────────
  STATUS_ROWS.forEach((row, i) => {
    const y      = ROW_Y + i * ROW_H;
    const lines  = row.label.split("\n");
    const lineH  = 9;
    const startY = y + ROW_H / 2 - ((lines.length - 1) * lineH) / 2;
    ctx.font      = "7.5px Arial";
    ctx.fillStyle = "#000";
    ctx.textAlign = "right";
    lines.forEach((line, li) => {
      ctx.fillText(line, GRID_LEFT - 4, startY + li * lineH);
    });
  });
}

// ─── Draw: status line ────────────────────────────────────────────────────────

function drawStatusLine(ctx: CanvasRenderingContext2D, blocks: TimeBlock[]) {
  if (blocks.length === 0) return;

  const sorted = [...blocks].sort((a, b) => a.start_hour - b.start_hour);
  let prevStatus: HosStatus | null = null;

  sorted.forEach((block) => {
    const rowIdx = statusRowIndex(block.status);
    const cy     = rowCenterY(rowIdx);
    const x1     = xForHour(block.start_hour);
    const x2     = xForHour(block.end_hour);
    const color  = STATUS_COLORS[block.status];

    ctx.strokeStyle = color;

    // Vertical transition from previous status
    if (prevStatus !== null && prevStatus !== block.status) {
      const prevCy = rowCenterY(statusRowIndex(prevStatus));
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, prevCy);
      ctx.lineTo(x1, cy);
      ctx.stroke();
    }

    // Horizontal line for this block
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x1, cy);
    ctx.lineTo(x2, cy);
    ctx.stroke();

    prevStatus = block.status;
  });
}

// ─── Draw: total hours column ────────────────────────────────────────────────

function drawTotalHours(ctx: CanvasRenderingContext2D, log: DayLog) {
  const hours = log.total_hours ?? {
    off_duty: 0, sleeper_berth: 0, driving: 0, on_duty_not_driving: 0,
  };

  STATUS_ROWS.forEach((row, i) => {
    const cy  = ROW_Y + i * ROW_H + ROW_H / 2 + 3;
    const val = hours[row.status as keyof typeof hours] ?? 0;
  ctx.font      = "bold 9px Arial";
  ctx.fillStyle = "#000";
  ctx.textAlign = "left";
  ctx.fillText(val.toFixed(2), GRID_RIGHT + 6, cy);
  });

  ctx.font      = "bold 9px Arial";
  ctx.fillStyle = "#000";
  ctx.textAlign = "left";
  ctx.fillText("= 24", GRID_RIGHT + 6, GRID_BOTTOM + 12);
}

// ─── Draw: remarks + Pro/Shipping input lines ─────────────────────────────────

function drawRemarks(ctx: CanvasRenderingContext2D, log: DayLog) {
  // "REMARKS" label
  ctx.font      = "bold 8.5px Arial";
  ctx.fillStyle = "#333";
  ctx.textAlign = "left";
  ctx.fillText("REMARKS", 6, REM_RULER_Y + 13);

  // Horizontal timeline ruler
  ctx.strokeStyle = "#777";
  ctx.lineWidth   = 0.8;
  ctx.beginPath();
  ctx.moveTo(GRID_LEFT, REM_RULER_Y);
  ctx.lineTo(GRID_RIGHT, REM_RULER_Y);
  ctx.stroke();

  // Hour ticks on remarks ruler
  for (let h = 0; h <= 24; h++) {
    const x = xForHour(h);
    ctx.strokeStyle = "#888";
    ctx.lineWidth   = 0.5;
    ctx.beginPath();
    ctx.moveTo(x, REM_RULER_Y);
    ctx.lineTo(x, REM_RULER_Y + 6);
    ctx.stroke();
  }

  // City / location labels (rotated 45°)
  ctx.save();
  log.remarks.forEach((remark) => {
    const x = xForHour(remark.hour);

    ctx.strokeStyle = "#ccc";
    ctx.lineWidth   = 0.5;
    ctx.beginPath();
    ctx.moveTo(x, REM_RULER_Y);
    ctx.lineTo(x, REM_RULER_Y + REM_CITIES_H - 4);
    ctx.stroke();

    ctx.save();
    ctx.translate(x + 2, REM_RULER_Y + 16);
    ctx.rotate(Math.PI / 4);
    ctx.font      = "8px Arial";
    ctx.fillStyle = "#333";
    ctx.textAlign = "left";
    ctx.fillText(remark.location, 0, 0);
    ctx.restore();
  });
  ctx.restore();

  // ── "Pro or Shipping No." — input-style line (not a textarea box) ──────────
  drawInputLine(
    ctx,
    GRID_LEFT, GRID_RIGHT,
    REM_FIELD1_LINE, REM_FIELD1_LABEL,
    "(PRO OR SHIPPING NO.)"
  );

}

// ─── Public draw function (used for off-screen PDF rendering) ─────────────────

export function drawDayLog(canvas: HTMLCanvasElement, log: DayLog, date: string): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, W, H);
  drawHeader(ctx, log, date);
  drawGrid(ctx);
  drawStatusLine(ctx, log.time_blocks);
  drawTotalHours(ctx, log);
  drawRemarks(ctx, log);
}

// ─── Component ────────────────────────────────────────────────────────────────

interface ELDLogCanvasProps {
  log: DayLog;
  date: string;
}

export default function ELDLogCanvas({ log, date }: ELDLogCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) drawDayLog(canvasRef.current, log, date);
  }, [log, date]);

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      data-testid="eld-canvas"
      style={{ width: "100%", height: "auto", border: "1px solid #ddd", borderRadius: 4 }}
      aria-label={`Driver's Daily Log — Day ${log.day_index + 1}`}
    />
  );
}
