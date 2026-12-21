import { expect, it } from "vitest";
import { isMobileDemo, isStaging } from "./staging.mjs";
const staging = {
  VERCEL: "1",
  VERCEL_ENV: "preview",
  VERCEL_GIT_COMMIT_REF: "codex/staging",
  VERCEL_GIT_REPO_OWNER: "oredipe",
  VERCEL_GIT_REPO_SLUG: "Duke",
};
it("allows the designated Git preview", () =>
  expect(isStaging(staging)).toBe(true));
it.each([
  {},
  { VERCEL_ENV: "production" },
  { VERCEL_GIT_COMMIT_REF: "main" },
  { VERCEL_GIT_REPO_OWNER: "someone-else" },
  { VERCEL_GIT_REPO_SLUG: "other" },
  { VERCEL: "0" },
])("keeps demos out of other environments %j", (overrides) => {
  expect(
    isStaging(
      Object.keys(overrides).length ? { ...staging, ...overrides } : {},
    ),
  ).toBe(false);
});

it("isolates the mobile demo from staging, forks and production", () => {
  const demo = { ...staging, VERCEL_GIT_COMMIT_REF: "codex/mobile-demo" };
  expect(isMobileDemo(demo)).toBe(true);
  expect(isStaging(demo)).toBe(false);
  expect(isMobileDemo(staging)).toBe(false);
  expect(isMobileDemo({ ...demo, VERCEL_ENV: "production" })).toBe(false);
  expect(isMobileDemo({ ...demo, VERCEL_GIT_REPO_OWNER: "other" })).toBe(false);
});
