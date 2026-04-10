import type { NextConfig } from "next";
import path from "path";

const backendRewriteTarget =
  process.env.BACKEND_PROXY_URL?.replace(/\/$/, "") ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://127.0.0.1:5001";

const nextConfig: NextConfig = {
  output: "standalone",
  turbopack: {
    root: path.join(__dirname),
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendRewriteTarget}/api/v1/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/notifications",
        destination: "/activity",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
