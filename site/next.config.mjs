import { readFileSync } from "node:fs";
const routing = JSON.parse(
  readFileSync(new URL("./vercel.json", import.meta.url), "utf8"),
);
export default {
  ...(process.env.PENDOYA_STATIC === "1"
    ? { output: "export" }
    : {
        async redirects() {
          return routing.redirects;
        },
        async headers() {
          return routing.headers;
        },
      }),
  images: { unoptimized: true },
  transpilePackages: ["@duke/design"],
  turbopack: { root: new URL("../", import.meta.url).pathname },
};
