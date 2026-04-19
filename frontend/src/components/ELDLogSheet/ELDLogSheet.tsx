"use client";

import React, { useState } from "react";
import {
  Box,
  Button,
  Chip,
  Divider,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import HotelIcon from "@mui/icons-material/Hotel";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
import type { DayLog } from "@/types";
import ELDLogCanvas, { drawDayLog } from "./ELDLogCanvas";

// ─── Constants ────────────────────────────────────────────────────────────────

const CANVAS_W = 1000;
const CANVAS_H = 480;
// PDF page size in points (1px = 0.75pt)
const PDF_W_PT = CANVAS_W * 0.75; // 750 pt
const PDF_H_PT = CANVAS_H * 0.75; // 360 pt

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function formatDate(dayIndex: number): string {
  const d = new Date();
  d.setDate(d.getDate() + dayIndex);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${mm}  ${dd}  ${yyyy}`;
}

/** Draw a log onto a temporary off-screen canvas and return its data URL */
function renderToDataUrl(log: DayLog, date: string): string {
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  drawDayLog(canvas, log, date);
  return canvas.toDataURL("image/png", 1.0);
}

// ─── PDF helpers ──────────────────────────────────────────────────────────────

async function downloadOneDayPdf(log: DayLog, dayIndex: number): Promise<void> {
  const { default: jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: [PDF_H_PT, PDF_W_PT] });
  const imgData = renderToDataUrl(log, formatDate(dayIndex));
  pdf.addImage(imgData, "PNG", 0, 0, PDF_W_PT, PDF_H_PT);
  pdf.save(`eld-log-day-${dayIndex + 1}.pdf`);
}

async function downloadAllDaysPdf(logs: DayLog[]): Promise<void> {
  const { default: jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: [PDF_H_PT, PDF_W_PT] });
  logs.forEach((log, i) => {
    if (i > 0) pdf.addPage();
    const imgData = renderToDataUrl(log, formatDate(i));
    pdf.addImage(imgData, "PNG", 0, 0, PDF_W_PT, PDF_H_PT);
  });
  pdf.save("eld-logs-all-days.pdf");
}

// ─── Day summary chips ────────────────────────────────────────────────────────

function DaySummary({ log }: { log: DayLog }) {
  const h = log.total_hours;
  return (
    <Stack direction="row" sx={{ mb: 1, flexWrap: "wrap", gap: 1 }}>
      <Chip icon={<AccessTimeIcon />} label={`Off Duty ${h.off_duty.toFixed(1)}h`} size="small" variant="outlined" />
      <Chip icon={<HotelIcon />} label={`Sleeper ${h.sleeper_berth.toFixed(1)}h`} size="small" color="secondary" variant="outlined" />
      <Chip icon={<DirectionsCarIcon />} label={`Driving ${h.driving.toFixed(1)}h`} size="small" color="success" variant="outlined" />
      <Chip icon={<LocalGasStationIcon />} label={`On Duty ND ${h.on_duty_not_driving.toFixed(1)}h`} size="small" color="warning" variant="outlined" />
      {log.total_miles > 0 && (
        <Chip label={`${log.total_miles.toFixed(0)} mi`} size="small" variant="outlined" />
      )}
    </Stack>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface ELDLogSheetProps {
  logs: DayLog[];
}

export default function ELDLogSheet({ logs }: ELDLogSheetProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [downloading, setDownloading] = useState(false);

  if (!logs || logs.length === 0) {
    return <Typography color="text.secondary" sx={{ p: 2 }}>No log data available.</Typography>;
  }

  const handleDownloadOne = async (i: number) => {
    setDownloading(true);
    try { await downloadOneDayPdf(logs[i], i); } finally { setDownloading(false); }
  };

  const handleDownloadAll = async () => {
    setDownloading(true);
    try { await downloadAllDaysPdf(logs); } finally { setDownloading(false); }
  };

  return (
    <Box>
      {/* Tab bar */}
      <Box sx={{ display: "flex", alignItems: "center", borderBottom: 1, borderColor: "divider", mb: 2 }}>
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ flex: 1 }}
        >
          {logs.map((_, i) => (
            <Tab key={i} label={`Day ${i + 1}`} data-testid={`tab-day-${i + 1}`} />
          ))}
        </Tabs>

        {/* Download All button */}
        {logs.length > 1 && (
          <Button
            startIcon={<PictureAsPdfIcon />}
            size="small"
            variant="outlined"
            color="error"
            disabled={downloading}
            onClick={handleDownloadAll}
            sx={{ ml: 1, whiteSpace: "nowrap" }}
          >
            All Days PDF
          </Button>
        )}
      </Box>

      {/* All canvases are always rendered (hidden when inactive) so PDF can access any day */}
      {logs.map((log, i) => (
        <Box key={i} sx={{ display: activeTab === i ? "block" : "none" }} data-testid={`log-sheet-day-${i + 1}`}>
          <DaySummary log={log} />

          {/* Canvas — always mounted for all days to allow off-screen PDF capture */}
          <ELDLogCanvas log={log} date={formatDate(i)} />

          {/* Per-day download */}
          <Box sx={{ mt: 1, display: "flex", justifyContent: "flex-end" }}>
            <Button
              startIcon={<DownloadIcon />}
              size="small"
              variant="outlined"
              color="error"
              disabled={downloading}
              onClick={() => handleDownloadOne(i)}
              data-testid={`btn-download-day-${i + 1}`}
            >
              Download PDF
            </Button>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
