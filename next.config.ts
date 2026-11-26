import type { NextConfig } from "next";

const nextConfig: NextConfig = {

  output: "standalone",

  images: {
    unoptimized: true,
  },

  serverExternalPackages: ["sharp"],

  poweredByHeader: false,

  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error", "warn", "info"] } : false,
  },
};

export default nextConfig;
