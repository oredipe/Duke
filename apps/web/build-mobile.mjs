import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { isMobileDemo, isStaging } from "./staging.mjs";

const out = resolve("public/pendoya-preview");
if (existsSync(out)) rmSync(out, { recursive: true });
const demo = isMobileDemo();
if (process.env.VERCEL === "1" && !demo) {
  throw Error("This static export requires the mobile demo preview branch");
}
if (isStaging() || demo) {
  console.log("Exporting the fictional Pendoya web preview");
  execFileSync(
    process.execPath,
    [
      resolve("../../node_modules/expo/bin/cli"),
      "export",
      "--platform",
      "web",
      "--max-workers",
      "2",
      "--output-dir",
      out,
    ],
    {
      cwd: resolve("../mobile"),
      stdio: "inherit",
      env: {
        ...process.env,
        EXPO_PUBLIC_MOBILE_DEMO: demo ? "1" : "",
        EXPO_NO_DOTENV: "1",
        EXPO_NO_TELEMETRY: "1",
        EXPO_OFFLINE: "1",
        EXPO_PUBLIC_PENDOYA_STAGE: "1",
        EXPO_PUBLIC_PENDOYA_DEV_KEY: "",
      },
    },
  );
  for (const file of readdirSync(out, { recursive: true })) {
    if (
      file.endsWith(".js") &&
      /sb_(publishable|secret)_[a-zA-Z0-9_-]{10,}/.test(
        readFileSync(resolve(out, file), "utf8"),
      )
    )
      throw Error("Unexpected credential in demo");
  }
}
