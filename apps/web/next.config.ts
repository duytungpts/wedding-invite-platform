import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: ["@wedding/core", "@wedding/templates", "@wedding/ui"],
};

export default nextConfig;
