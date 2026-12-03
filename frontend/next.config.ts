import type { NextConfig } from "next";

// Where the FastAPI backend lives. This file is read at BUILD time and baked
// into the build, so on Cloud Run the API URL is passed as a Docker build arg
// (see deploy/04-deploy-web.sh). Locally it defaults to the uvicorn dev server.
const BACKEND_URL = (process.env.BACKEND_URL || "http://localhost:8000").replace(/\/$/, "");

const nextConfig: NextConfig = {
  // Self-contained server (.next/standalone/server.js) for a small container image.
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
  // The browser only ever talks to this website: /api/* is forwarded to FastAPI.
  // Keeping the API on the same origin is what makes the HttpOnly login cookie
  // work on Cloud Run, where the web and API services get different *.run.app
  // hosts (browsers treat those as different sites and drop SameSite cookies).
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` }];
  },
};

export default nextConfig;
