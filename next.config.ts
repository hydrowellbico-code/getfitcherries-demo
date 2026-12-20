import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // the GitHub Pages staging links node_modules / public / data to a sibling folder: let Turbopack follow them
  ...(process.env.TURBOPACK_ROOT ? { turbopack: { root: path.resolve(process.env.TURBOPACK_ROOT) } } : {}),
};

export default nextConfig;
