"use client";

import React from "react";
import { AppBar, Box, Button, Toolbar, Typography } from "@mui/material";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import HelpOutlineIcon from "@mui/icons-material/HelpOutlineOutlined";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AppTopBar() {
  const pathname = usePathname();

  return (
    <AppBar position="static" elevation={3} sx={{ bgcolor: "primary.main" }}>
      <Toolbar sx={{ gap: 1 }}>
        {/* Brand */}
        <LocalShippingIcon sx={{ mr: 0.5 }} />
        <Typography
          variant="h6"
          component={Link}
          href="/"
          sx={{
            color: "inherit",
            textDecoration: "none",
            fontWeight: 700,
            flexGrow: 1,
          }}
        >
          SpoterAI — ELD Trip Planner
        </Typography>

        {/* Navigation links */}
        <Button
          component={Link}
          href="/help"
          startIcon={<HelpOutlineIcon />}
          sx={{
            color: "white",
            borderColor: pathname === "/help" ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.4)",
            border: "1px solid",
            fontWeight: pathname === "/help" ? 700 : 400,
            "&:hover": { borderColor: "white", bgcolor: "rgba(255,255,255,0.1)" },
          }}
        >
          Help & Instructions
        </Button>
      </Toolbar>
    </AppBar>
  );
}
