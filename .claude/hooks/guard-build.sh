#!/usr/bin/env bash
# PreToolUse / Bash guard.
#
# Blocks a production build while `next dev` is serving. The production build
# rewrites .next underneath the dev server, which then answers its own chunk
# requests with 500 and an empty body. The page still returns 200 and the HUD
# still renders -- but <canvas> is never created and every count reads 0, which
# looks exactly like a data-layer or WebGL failure and is neither.
set -u

payload=$(cat)
cmd=$(printf '%s' "$payload" | jq -r '.tool_input.command // empty' 2>/dev/null)
[ -n "$cmd" ] || exit 0

# Only care about build invocations.
printf '%s' "$cmd" | grep -Eq '(^|[;&|[:space:]])(next build|(npm run|npm run -s|pnpm|yarn|bun run) +build)([[:space:]]|$|[;&|])' || exit 0

# Is anything listening on :3000?
ss -ltn 2>/dev/null | grep -Eq '[^0-9]3000[[:space:]]' || exit 0

reason='A dev server is listening on :3000. Running a production build now rewrites .next underneath it, after which the dev server answers its own chunk requests with 500 and an empty body -- the page still returns 200 and the HUD still renders, but <canvas> is never created and every count reads 0. Stop `next dev` first, then `rm -rf .next` if the build already ran.'

jq -n --arg r "$reason" '{
  hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: "deny",
    permissionDecisionReason: $r
  }
}'
