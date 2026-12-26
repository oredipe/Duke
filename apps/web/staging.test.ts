import { expect, it } from "vitest";
import { isDemoRelease, isStaging } from "./staging.mjs";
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

const release = {
  ...staging,
  VERCEL_ENV: "production",
  VERCEL_PROJECT_NAME: "pendoya-demo",
};
it("allows only the standalone demo export in its production project", () => {
  expect(isDemoRelease(release)).toBe(true);
  expect(isStaging(release)).toBe(false);
});
it.each([
  { VERCEL_PROJECT_NAME: "duke" },
  { VERCEL_PROJECT_NAME: "pendoya-website" },
  { VERCEL_ENV: "preview" },
  { VERCEL_GIT_COMMIT_REF: "main" },
  { VERCEL_GIT_REPO_OWNER: "other" },
  { VERCEL_GIT_REPO_SLUG: "other" },
  { VERCEL: "0" },
])("rejects a public export for %j", (overrides) => {
  expect(isDemoRelease({ ...release, ...overrides })).toBe(false);
});
