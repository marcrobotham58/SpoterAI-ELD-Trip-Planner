import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",   // generates static out/ folder — deploy as-is to Netlify
  trailingSlash: true, // required for Netlify static hosting (e.g. /help/ not /help)
};

export default nextConfig;
