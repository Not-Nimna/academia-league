import type { NextConfig } from "next";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  // Keep Turbopack module resolution scoped to this Next app folder.
  turbopack: {
    root: appRoot,
  },
};

export default nextConfig;
