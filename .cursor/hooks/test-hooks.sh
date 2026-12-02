#!/bin/bash

# Test script for Cursor agent hooks
# Tests both block-protected-files.sh and block-dangerous-commands.sh

set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROTECTED_FILES_HOOK="$SCRIPT_DIR/block-protected-files.sh"
DANGEROUS_COMMANDS_HOOK="$SCRIPT_DIR/block-dangerous-commands.sh"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

pass_count=0
fail_count=0

# Test helper function
test_hook() {
  local test_name="$1"
  local hook_script="$2"
  local input_json="$3"
  local expected_permission="$4"  # "allow" or "deny"
  
  echo -n "Testing: $test_name ... "
  
  # Run the hook and capture output, with timeout to prevent hanging
  # Note: We need to handle exit codes without failing due to set -e
  set +e
  result=$(timeout 5s bash "$hook_script" <<< "$input_json" 2>&1)
  exit_code=$?
  set -e
  
  # Check for timeout
  if [ $exit_code -eq 124 ]; then
    echo -e "${RED}FAIL${NC} (timeout)"
    echo "  Input: $input_json"
    fail_count=$((fail_count + 1))
    return
  fi
  
  if [[ "$expected_permission" == "deny" ]]; then
    if [[ "$result" =~ \"permission\":[[:space:]]*\"deny\" ]] || [[ "$result" =~ \"continue\":[[:space:]]*false ]]; then
      echo -e "${GREEN}PASS${NC} (blocked as expected)"
      pass_count=$((pass_count + 1))
    else
      echo -e "${RED}FAIL${NC} (should have blocked)"
      echo "  Input: $input_json"
      echo "  Output: $result"
      fail_count=$((fail_count + 1))
    fi
  else
    if [[ "$result" =~ \"permission\":[[:space:]]*\"allow\" ]] || [[ "$result" =~ \"continue\":[[:space:]]*true ]]; then
      echo -e "${GREEN}PASS${NC} (allowed as expected)"
      pass_count=$((pass_count + 1))
    else
      echo -e "${RED}FAIL${NC} (should have allowed)"
      echo "  Input: $input_json"
      echo "  Output: $result"
      fail_count=$((fail_count + 1))
    fi
  fi
}

echo "========================================="
echo "Testing block-protected-files.sh"
echo "========================================="

# Protected files that should be DENIED
test_hook "Block .github/workflows/ci.yml" "$PROTECTED_FILES_HOOK" \
  '{"tool":"Write","tool_input":{"path":".github/workflows/ci.yml"}}' "deny"

test_hook "Block .github/CODEOWNERS" "$PROTECTED_FILES_HOOK" \
  '{"tool":"Write","tool_input":{"path":".github/CODEOWNERS"}}' "deny"

test_hook "Block bun.lock" "$PROTECTED_FILES_HOOK" \
  '{"tool":"Write","tool_input":{"path":"bun.lock"}}' "deny"

test_hook "Block bun.lockb" "$PROTECTED_FILES_HOOK" \
  '{"tool":"Write","tool_input":{"path":"bun.lockb"}}' "deny"

test_hook "Block .cursor/hooks.json" "$PROTECTED_FILES_HOOK" \
  '{"tool":"Write","tool_input":{"path":".cursor/hooks.json"}}' "deny"

test_hook "Block .cursor/hooks/block-protected-files.sh" "$PROTECTED_FILES_HOOK" \
  '{"tool":"Write","tool_input":{"path":".cursor/hooks/block-protected-files.sh"}}' "deny"

test_hook "Block AGENTS.md" "$PROTECTED_FILES_HOOK" \
  '{"tool":"Write","tool_input":{"path":"AGENTS.md"}}' "deny"

test_hook "Block nested AGENTS.md" "$PROTECTED_FILES_HOOK" \
  '{"tool":"Write","tool_input":{"path":"docs/AGENTS.md"}}' "deny"

# Non-protected files that should be ALLOWED
test_hook "Allow app/page.tsx" "$PROTECTED_FILES_HOOK" \
  '{"tool":"Write","tool_input":{"path":"app/page.tsx"}}' "allow"

test_hook "Allow README.md" "$PROTECTED_FILES_HOOK" \
  '{"tool":"Write","tool_input":{"path":"README.md"}}' "allow"

test_hook "Allow package.json" "$PROTECTED_FILES_HOOK" \
  '{"tool":"Write","tool_input":{"path":"package.json"}}' "allow"

echo ""
echo "========================================="
echo "Testing block-dangerous-commands.sh"
echo "========================================="

# Dangerous rm commands that should be DENIED
test_hook "Block: rm -rf /" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf /"}' "deny"

test_hook "Block: rm -Rf /" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -Rf /"}' "deny"

test_hook "Block: rm -r -f /" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -r -f /"}' "deny"

test_hook "Block: rm -f -r /" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -f -r /"}' "deny"

test_hook "Block: rm -rf ~" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf ~"}' "deny"

test_hook "Block: rm -rf \$HOME" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf $HOME"}' "deny"

test_hook "Block: rm -rf ." "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf ."}' "deny"

test_hook "Block: rm -rf *" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf *"}' "deny"

# Safe rm commands that should be ALLOWED
test_hook "Allow: rm -rf .next" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf .next"}' "allow"

test_hook "Allow: rm -rf /tmp/x" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf /tmp/x"}' "allow"

test_hook "Allow: rm -rf node_modules" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf node_modules"}' "allow"

test_hook "Allow: rm -f file.txt" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -f file.txt"}' "allow"

# Force push commands that should be DENIED
test_hook "Block: git push -f origin main" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push -f origin main"}' "deny"

test_hook "Block: git push --force origin main" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push --force origin main"}' "deny"

test_hook "Block: git push --force-with-lease origin main" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push --force-with-lease origin main"}' "deny"

test_hook "Block: git push -f origin master" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push -f origin master"}' "deny"

test_hook "Block: git push origin main --force" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push origin main --force"}' "deny"

# Safe git push commands that should be ALLOWED
test_hook "Allow: git push origin feature-branch" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push origin feature-branch"}' "allow"

test_hook "Allow: git push -f origin feature-branch" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push -f origin feature-branch"}' "allow"

test_hook "Allow: git push --force-with-lease origin feature-branch" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push --force-with-lease origin feature-branch"}' "allow"

# Other safe commands that should be ALLOWED
test_hook "Allow: ls -la" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"ls -la"}' "allow"

test_hook "Allow: bun run build" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"bun run build"}' "allow"

echo ""
echo "========================================="
echo "Test Summary"
echo "========================================="
echo -e "${GREEN}Passed: $pass_count${NC}"
echo -e "${RED}Failed: $fail_count${NC}"
echo "========================================="

if [ $fail_count -eq 0 ]; then
  echo -e "${GREEN}All tests passed!${NC}"
  exit 0
else
  echo -e "${RED}Some tests failed!${NC}"
  exit 1
fi
