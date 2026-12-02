import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";
import path from "node:path";

// One .env at the repository root serves backend/, frontend/ and admin/.
// Only NEXT_PUBLIC_* values ever reach the browser.
loadEnvConfig(path.join(process.cwd(), ".."));

const nextConfig: NextConfig = {
  // Public Cloudflare Tunnel hostname; without this the dev server blocks its HMR and asset requests.
  allowedDevOrigins: ["airone.demodev.dev"],
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
