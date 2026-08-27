import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev overlay's floating disc sits bottom-left, directly over the ops chrome,
  // and reads as a control the design doesn't have. It only ever renders in `next
  // dev`, but it also pollutes every verification screenshot — turn it off.
  devIndicators: false,
};

export default nextConfig;
