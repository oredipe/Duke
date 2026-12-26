#!/bin/sh
# Vercel skips a build on exit 0. Compare against the last successful
# deployment so a failed build or a multi-commit push cannot hide changes.
[ "$VERCEL_GIT_COMMIT_REF" = "codex/staging" ] || exit 0
[ -n "$VERCEL_GIT_PREVIOUS_SHA" ] || exit 1
cd .. || exit 1
git diff --quiet "$VERCEL_GIT_PREVIOUS_SHA" HEAD -- apps/mobile packages demo \
  apps/web/build-mobile.mjs apps/web/staging.mjs scripts package.json \
  package-lock.json .nvmrc .npmrc || exit 1
