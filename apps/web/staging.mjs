// Only the dedicated protected Git preview may include the demo.
/** @param {Record<string, string | undefined>} [env] */
function isPreview(env = process.env) {
  return (
    env.VERCEL === "1" &&
    env.VERCEL_ENV === "preview" &&
    env.VERCEL_GIT_REPO_OWNER === "oredipe" &&
    env.VERCEL_GIT_REPO_SLUG?.toLowerCase() === "duke"
  );
}

/** @param {Record<string, string | undefined>} [env] */
export function isStaging(env = process.env) {
  return isPreview(env) && env.VERCEL_GIT_COMMIT_REF === "codex/staging";
}

/** @param {Record<string, string | undefined>} [env] */
export function isMobileDemo(env = process.env) {
  return isPreview(env) && env.VERCEL_GIT_COMMIT_REF === "codex/mobile-demo";
}
