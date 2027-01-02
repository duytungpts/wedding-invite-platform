import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone bật khi build Docker Linux (NEXT_OUTPUT_STANDALONE=1); tắt trên Windows local để tránh EPERM symlink.
  ...(process.env.NEXT_OUTPUT_STANDALONE === "1" ? { output: "standalone" } : {}),
  transpilePackages: ["@wedding/core", "@wedding/templates", "@wedding/ui"],
};

export default nextConfig;
