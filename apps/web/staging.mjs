// Gate the embedded preview separately from the standalone demo.
/** @param {Record<string, string | undefined>} [env] */
export function isStaging(env = process.env) {
  return (
    env.VERCEL === "1" &&
    env.VERCEL_ENV === "preview" &&
    env.VERCEL_GIT_COMMIT_REF === "codex/staging" &&
    env.VERCEL_GIT_REPO_OWNER === "oredipe" &&
    env.VERCEL_GIT_REPO_SLUG?.toLowerCase() === "duke"
  );
}

// Only the standalone sample-data project can publish the mobile export.
/** @param {Record<string, string | undefined>} [env] */
export function isDemoRelease(env = process.env) {
  return (
    env.VERCEL === "1" &&
    env.VERCEL_ENV === "production" &&
    env.VERCEL_PROJECT_NAME === "pendoya-demo" &&
    env.VERCEL_GIT_COMMIT_REF === "codex/staging" &&
    env.VERCEL_GIT_REPO_OWNER === "oredipe" &&
    env.VERCEL_GIT_REPO_SLUG?.toLowerCase() === "duke"
  );
}
