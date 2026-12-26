import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { isDemoRelease, isStaging } from "./staging.mjs";

const demo = process.argv.includes("--public-demo");
if (demo && !isDemoRelease())
  throw Error("Unapproved mobile demo build target");
const out = resolve(demo ? "../../demo/dist" : "public/pendoya-preview");
if (existsSync(out)) rmSync(out, { recursive: true });
if (demo || isStaging()) {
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
        ...Object.fromEntries(
          Object.entries(process.env).filter(
            ([key]) => !key.startsWith("EXPO_PUBLIC_"),
          ),
        ),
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
