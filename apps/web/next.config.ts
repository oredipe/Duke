import type { NextConfig } from "next";
const config: NextConfig = {
  transpilePackages: ["@duke/domain", "@duke/design"],
  devIndicators: false,
};
export default config;
