import React from "react";
import {
  Box,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import HotelIcon from "@mui/icons-material/Hotel";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ color: "primary.main" }}>
          {title}
        </Typography>
        <Divider sx={{ mb: 2 }} />
        {children}
      </CardContent>
    </Card>
  );
}

// ─── Status legend ────────────────────────────────────────────────────────────

const STATUS_ITEMS = [
  { color: "#1976d2", icon: <AccessTimeIcon />, label: "Off Duty", desc: "Driver is off duty — not responsible for the vehicle." },
  { color: "#7b1fa2", icon: <HotelIcon />, label: "Sleeper Berth", desc: "Resting in the truck's sleeper berth. Can be combined with Off Duty for the mandatory 10-hour rest (e.g. 7h SB + 3h OD)." },
  { color: "#2e7d32", icon: <DirectionsCarIcon />, label: "Driving", desc: "Vehicle is in motion. Limited to 11 hours per shift and 8 consecutive hours before a mandatory break." },
  { color: "#e65100", icon: <LocalGasStationIcon />, label: "On Duty (Not Driving)", desc: "Performing work duties — pre-trip inspection, fueling, loading/unloading, dispatch check-in, post-trip." },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HelpPage() {
  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
          Help &amp; Instructions
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Everything you need to know about using the SpoterAI ELD Trip Planner.
        </Typography>

        {/* ── How to use ── */}
        <Section title="How to Use the App">
          <Stack spacing={2}>
            {[
              { step: "1", title: "Enter Trip Details", body: "Fill in your current location, pickup location, and drop-off location. Type an address and choose from the autocomplete suggestions, or click the 📍 button next to Current Location to auto-detect your GPS position." },
              { step: "2", title: "Enter Current Cycle Used", body: "Enter the total on-duty hours you have already used in the current 8-day cycle (0 – 69.9 hours). This ensures your log sheets comply with the 70-hour limit." },
              { step: "3", title: "Click Generate", body: "The app contacts the routing service, calculates a compliant HOS (Hours of Service) schedule, and produces the route map and Driver's Daily Log sheets." },
              { step: "4", title: "Review the Route Map", body: "The map shows your full route with colour-coded markers for your start, pickup, drop-off, fuel stops, and rest stops. Click any marker for details." },
              { step: "5", title: "Download the Log Sheets", body: 'Switch between day tabs to review each Driver\'s Daily Log. Download individual days as PDF, or use the "All Days PDF" button to get every sheet in a single file.' },
            ].map(({ step, title, body }) => (
              <Box key={step} sx={{ display: "flex", gap: 2 }}>
                <Box
                  sx={{
                    width: 32, height: 32, borderRadius: "50%", bgcolor: "primary.main",
                    color: "white", display: "flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 700, fontSize: 14, flexShrink: 0, mt: 0.3,
                  }}
                >
                  {step}
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
                  <Typography variant="body2" color="text.secondary">{body}</Typography>
                </Box>
              </Box>
            ))}
          </Stack>
        </Section>

        {/* ── HOS Rules ── */}
        <Section title="Hours of Service (HOS) Rules Applied">
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            This app applies the FMCSA <strong>property-carrying driver</strong> rules under the{" "}
            <strong>70-hour / 8-day cycle</strong> with no adverse driving conditions.
          </Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell><strong>Rule</strong></TableCell>
                <TableCell><strong>Limit</strong></TableCell>
                <TableCell><strong>Reset condition</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[
                ["Driving limit per shift", "11 hours", "10-hour off-duty rest"],
                ["On-duty window", "14 hours from start of shift", "10-hour off-duty rest"],
                ["Consecutive driving", "8 hours", "≥ 30-minute break (Off Duty)"],
                ["Cycle limit", "70 hours in 8 days", "34-hour restart (not modelled)"],
              ].map(([rule, limit, reset]) => (
                <TableRow key={rule}>
                  <TableCell>{rule}</TableCell>
                  <TableCell><Chip label={limit} size="small" color="warning" variant="outlined" /></TableCell>
                  <TableCell>{reset}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>

        {/* ── Trip Assumptions ── */}
        <Section title="Trip Assumptions">
          <Grid container spacing={2}>
            {[
              { icon: "🕗", label: "Trip start", desc: "08:00 AM on Day 1" },
              { icon: "🔍", label: "Pre-trip inspection", desc: "30 minutes (On Duty, Not Driving)" },
              { icon: "📦", label: "Pickup & Drop-off", desc: "1 hour each (On Duty, Not Driving)" },
              { icon: "📋", label: "Post-trip inspection", desc: "1 hour (On Duty, Not Driving)" },
              { icon: "⛽", label: "Fuel stop", desc: "Every 1,000 miles, 15 minutes each" },
              { icon: "🛏", label: "Mandatory rest", desc: "7h Sleeper Berth + 3h Off Duty = 10h" },
              { icon: "⏸", label: "Mandatory break", desc: "30 minutes Off Duty after 8 consecutive driving hours" },
              { icon: "🚫", label: "Adverse conditions", desc: "Not applied (no extra 2-hour allowance)" },
            ].map(({ icon, label, desc }) => (
              <Grid key={label} size={{ xs: 12, sm: 6 }}>
                <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
                  <Typography sx={{ fontSize: 24, lineHeight: 1.2 }}>{icon}</Typography>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{label}</Typography>
                    <Typography variant="body2" color="text.secondary">{desc}</Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Section>

        {/* ── Log sheet legend ── */}
        <Section title="How to Read the Log Sheet">
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Each Driver's Daily Log covers one 24-hour period (midnight to midnight). A continuous
            line is drawn across 4 rows representing the driver's duty status at each point in time.
          </Typography>
          <Stack spacing={1.5}>
            {STATUS_ITEMS.map(({ color, label, desc }) => (
              <Box key={label} sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                <Box sx={{ width: 40, height: 4, bgcolor: color, borderRadius: 1, mt: 1, flexShrink: 0 }} />
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, color }}>{label}</Typography>
                  <Typography variant="body2" color="text.secondary">{desc}</Typography>
                </Box>
              </Box>
            ))}
          </Stack>
          <Box sx={{ mt: 2, p: 2, bgcolor: "grey.50", borderRadius: 2 }}>
            <Typography variant="body2" color="text.secondary">
              <strong>Remarks section:</strong> City names appear along the timeline at the hour the driver arrived at or departed from that location. The total hours for each status are shown on the right side, and must sum to 24.
            </Typography>
          </Box>
        </Section>

        {/* ── Map legend ── */}
        <Section title="Map Marker Legend">
          <Grid container spacing={2}>
            {[
              { color: "#1565c0", label: "Start", desc: "Your current location" },
              { color: "#2e7d32", label: "Pickup", desc: "Load pickup point" },
              { color: "#b71c1c", label: "Drop-off", desc: "Final delivery destination" },
              { color: "#e65100", label: "Fuel Stop", desc: "Auto-inserted every 1,000 miles" },
              { color: "#6a1b9a", label: "Rest Stop", desc: "Mandatory 10-hour rest" },
            ].map(({ color, label, desc }) => (
              <Grid key={label} size={{ xs: 12, sm: 6, md: 4 }}>
                <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
                  <Box sx={{ width: 14, height: 14, borderRadius: "50%", bgcolor: color, flexShrink: 0, border: "2px solid white", boxShadow: 1 }} />
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{label}</Typography>
                    <Typography variant="caption" color="text.secondary">{desc}</Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Section>

        {/* ── Technologies ── */}
        <Section title="Technologies & Data Sources">
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            All external services are free and require no API key.
          </Typography>
          <Stack spacing={0.5}>
            {[
              ["Routing", "OSRM (Open Source Routing Machine) — router.project-osrm.org"],
              ["Geocoding / Autocomplete", "Nominatim (OpenStreetMap) — nominatim.openstreetmap.org"],
              ["Map tiles", "OpenStreetMap — tile.openstreetmap.org"],
              ["Backend", "Django 5 + Django REST Framework"],
              ["Frontend", "Next.js 16 + Material UI v9"],
              ["PDF export", "jsPDF"],
            ].map(([tech, service]) => (
              <Box key={tech} sx={{ display: "flex", gap: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 200 }}>{tech}:</Typography>
                <Typography variant="body2" color="text.secondary">{service}</Typography>
              </Box>
            ))}
          </Stack>
        </Section>
      </Container>
    </Box>
  );
}
