#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

bun run check

TEMPLATE="${ROOT_DIR}/.github/pull_request_template.md"
if [[ -f "$TEMPLATE" ]]; then
  gh pr create --fill --body-file "$TEMPLATE"
else
  gh pr create --fill
fi
