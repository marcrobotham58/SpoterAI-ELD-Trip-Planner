"use client";

import React from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Container,
  Divider,
  Grid,
  Typography,
} from "@mui/material";
import TripForm from "@/components/TripForm/TripForm";
import RouteMap from "@/components/RouteMap/RouteMap";
import ELDLogSheet from "@/components/ELDLogSheet/ELDLogSheet";
import { useTripPlanner } from "@/hooks/useTripPlanner";

// ─── App shell ────────────────────────────────────────────────────────────────

export default function HomePage() {
  const { loading, result, error, submit } = useTripPlanner();

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* ── Main two-column layout ── */}
        <Grid container spacing={3} sx={{ alignItems: "flex-start" }}>
          {/* Left column: Form */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Trip Details
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <TripForm onSubmit={submit} loading={loading} />
              </CardContent>
            </Card>
          </Grid>

          {/* Right column: Map */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card sx={{ height: "100%" }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Route Map
                </Typography>
                <Divider sx={{ mb: 2 }} />

                {error && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                  </Alert>
                )}

                {result ? (
                  <RouteMap route={result.route} height={440} />
                ) : (
                  <Box
                    sx={{
                      height: 440,
                      bgcolor: "grey.100",
                      borderRadius: 2,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "text.disabled",
                      gap: 1,
                    }}
                  >
                    <Typography variant="h1" sx={{ fontSize: 48, lineHeight: 1 }}>🗺️</Typography>
                    <Typography variant="body2">
                      Enter trip details and click Generate to see the route.
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* ── Driver's Daily Log section ── */}
        <Box sx={{ mt: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Driver&apos;s Daily Log
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {result ? (
                <ELDLogSheet logs={result.eld_logs} />
              ) : (
                <Box
                  sx={{
                    minHeight: 160,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "text.disabled",
                  }}
                >
                  <Typography variant="body2">
                    Log sheets will appear here after generating.
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>
      </Container>
    </Box>
  );
}
