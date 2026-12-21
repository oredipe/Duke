import type { NextConfig } from "next";
import { isStaging } from "./staging.mjs";
const config: NextConfig = {
  transpilePackages: ["@duke/domain", "@duke/design"],
  devIndicators: false,
  async rewrites() {
    if (!isStaging()) return [];
    return {
      beforeFiles: [
        { source: "/consumer", destination: "/pendoya-preview/index.html" },
        {
          source: "/account",
          has: [{ type: "query", key: "preview", value: "pets" }],
          destination: "/pendoya-preview/index.html",
        },
        {
          source: "/_expo/:path*",
          destination: "/pendoya-preview/_expo/:path*",
        },
        {
          source: "/assets/:path*",
          destination: "/pendoya-preview/assets/:path*",
        },
      ],
    };
  },
  async headers() {
    return isStaging()
      ? [
          {
            source: "/:path*",
            headers: [
              { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
            ],
          },
        ]
      : [];
  },
};
export default config;
