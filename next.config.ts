import type { NextConfig } from "next";

const apiBase = (process.env.NEXT_PUBLIC_API_URL || "https://galaxy-store-api.vercel.app").replace(/\/$/, "");
const apiUrl = new URL(apiBase);

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: apiUrl.protocol === "http:" ? "http" : "https",
        hostname: apiUrl.hostname,
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
