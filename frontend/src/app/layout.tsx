import type { Metadata } from "next";
import ThemeRegistry from "./ThemeRegistry";
import AppTopBar from "@/components/AppTopBar/AppTopBar";

export const metadata: Metadata = {
  title: "SpoterAI — ELD Trip Planner",
  description: "Plan truck routes and auto-generate FMCSA Driver's Daily Log sheets",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ThemeRegistry>
          <AppTopBar />
          {children}
        </ThemeRegistry>
      </body>
    </html>
  );
}
