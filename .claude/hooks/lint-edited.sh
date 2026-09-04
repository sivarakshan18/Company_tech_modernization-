#!/usr/bin/env bash
# PostToolUse / Write|Edit.
#
# Lints ONLY the file just written, in company-airport. There is no formatter
# configured in this repo, so this reports rather than rewrites: eslint output
# is fed back as additionalContext so the problem is seen immediately instead of
# at the next full `npm run lint`.
set -u

APP=/home/finstein-emp/Documents/AERIS/company-airport

payload=$(cat)
f=$(printf '%s' "$payload" | jq -r '.tool_input.file_path // .tool_response.filePath // empty' 2>/dev/null)
[ -n "$f" ] || exit 0

case "$f" in
  "$APP"/*.ts|"$APP"/*.tsx|"$APP"/*.mts) ;;
  *) exit 0 ;;
esac
case "$f" in
  *"/node_modules/"*|*"/.next/"*|*"/scripts/verify/"*) exit 0 ;;
esac
[ -f "$f" ] || exit 0
[ -x "$APP/node_modules/.bin/eslint" ] || exit 0

out=$(cd "$APP" && ./node_modules/.bin/eslint --no-warn-ignored "$f" 2>&1)
[ -n "$out" ] || exit 0

jq -n --arg o "$out" '{
  hookSpecificOutput: {
    hookEventName: "PostToolUse",
    additionalContext: ("eslint on the file just edited:\n" + $o)
  }
}'
