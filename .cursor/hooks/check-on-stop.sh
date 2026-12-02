#!/usr/bin/env bash
# stop hook: run bun run check; on failure tell the agent to fix itself.
# Install to .cursor/hooks/check-on-stop.sh (lead installs from docs/factory/proposed/).

set -uo pipefail

input=$(cat || true)
status=$(printf '%s' "$input" | jq -r '.status // "completed"' 2>/dev/null || echo "completed")

if [ "$status" != "completed" ]; then
  printf '{}\n'
  exit 0
fi

tmp_out="$(mktemp)"
tmp_err="$(mktemp)"
cleanup() {
  rm -f "$tmp_out" "$tmp_err"
}
trap cleanup EXIT

if bun run check >"$tmp_out" 2>"$tmp_err"; then
  printf '{}\n'
  exit 0
fi

combined="$(cat "$tmp_out" "$tmp_err" 2>/dev/null | tail -c 12000 | jq -Rs .)"
jq -n --argjson out "$combined" \
  '{followup_message: ("`bun run check` failed. Fix every failure yourself, then stop again. Do not open or update a PR while check is red.\n\n" + $out)}'
exit 0
