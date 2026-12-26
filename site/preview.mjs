import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
execFileSync(
  process.execPath,
  [require.resolve("next/dist/bin/next"), "build"],
  {
    stdio: "inherit",
    env: { ...process.env, PENDOYA_STATIC: "1", PENDOYA_PUBLISH: "0" },
  },
);
const home = readFileSync("out/index.html", "utf8");
for (const text of [
  "Coming to Lagos",
  "Explore features",
  "Doova Labs Limited",
  "noindex",
  "/favicon.svg",
]) {
  assert.ok(home.includes(text), text);
}
assert.doesNotMatch(home, /Join the waitlist|<form\b|Preview sign-up/);
for (const name of [
  "privacy.html",
  "terms.html",
  "pendoya.jpg",
  "favicon.svg",
  "favicon.ico",
  "apple-touch-icon.png",
]) {
  assert.ok(existsSync("out/" + name), name);
}
for (const name of ["api", "admin.html", "consumer.html", "merchant.html"]) {
  assert.ok(!existsSync("out/" + name), name);
}
