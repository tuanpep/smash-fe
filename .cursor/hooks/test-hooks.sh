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
  local expected_exit_code="$5"   # optional, defaults to 0 for allow, 2 for deny
  
  if [ -z "$expected_exit_code" ]; then
    if [ "$expected_permission" == "deny" ]; then
      expected_exit_code=2
    else
      expected_exit_code=0
    fi
  fi
  
  echo -n "Testing: $test_name ... "
  
  # Run the hook and capture output, with timeout to prevent hanging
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
  
  # Check exit code
  if [ $exit_code -ne $expected_exit_code ]; then
    echo -e "${RED}FAIL${NC} (exit code $exit_code, expected $expected_exit_code)"
    echo "  Input: $input_json"
    echo "  Output: $result"
    fail_count=$((fail_count + 1))
    return
  fi
  
  if [[ "$expected_permission" == "deny" ]]; then
    if [[ "$result" =~ \"permission\":[[:space:]]*\"deny\" ]] || [[ "$result" =~ \"continue\":[[:space:]]*false ]]; then
      echo -e "${GREEN}PASS${NC} (blocked as expected, exit $exit_code)"
      pass_count=$((pass_count + 1))
    else
      echo -e "${RED}FAIL${NC} (should have blocked)"
      echo "  Input: $input_json"
      echo "  Output: $result"
      fail_count=$((fail_count + 1))
    fi
  else
    if [[ "$result" =~ \"permission\":[[:space:]]*\"allow\" ]] || [[ "$result" =~ \"continue\":[[:space:]]*true ]]; then
      echo -e "${GREEN}PASS${NC} (allowed as expected, exit $exit_code)"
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

# Protected files that should be DENIED (tool_name = Cursor payload key)
test_hook "Block .github/workflows/ci.yml" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":".github/workflows/ci.yml"}}' "deny"

test_hook "Block .github/dependabot.yml" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":".github/dependabot.yml"}}' "deny"

test_hook "Block .github/CODEOWNERS" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":".github/CODEOWNERS"}}' "deny"

test_hook "Block .github/pull_request_template.md" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":".github/pull_request_template.md"}}' "deny"

test_hook "Block bun.lock" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":"bun.lock"}}' "deny"

test_hook "Block bun.lockb" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":"bun.lockb"}}' "deny"

test_hook "Block .cursor/hooks.json" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":".cursor/hooks.json"}}' "deny"

test_hook "Block .cursor/hooks/block-protected-files.sh" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":".cursor/hooks/block-protected-files.sh"}}' "deny"

test_hook "Block AGENTS.md" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":"AGENTS.md"}}' "deny"

test_hook "Block nested AGENTS.md" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":"docs/AGENTS.md"}}' "deny"

# Test with file_path instead of path
test_hook "Block with file_path location" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"file_path":".github/workflows/ci.yml"}}' "deny"

# NEW: Test tool_name (Cursor now sends this instead of tool)
test_hook "Block with tool_name key" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":".github/workflows/ci.yml"}}' "deny"

# NEW: Test Write and Delete with no path (empty path guard)
test_hook "Deny Write with no path" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{}}' "deny"

test_hook "Deny Delete with no path" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Delete","tool_input":{}}' "deny"

# NEW: Test with unknown path keys (target_file, etc)
test_hook "Deny Write with target_file key" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"target_file":"some/file.txt"}}' "deny"

test_hook "Deny Delete with unknown key" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Delete","tool_input":{"unknown_key":"some/file.txt"}}' "deny"

# Non-protected files that should be ALLOWED
test_hook "Allow app/page.tsx" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":"app/page.tsx"}}' "allow"

test_hook "Allow README.md" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":"README.md"}}' "allow"

test_hook "Allow package.json" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":"package.json"}}' "allow"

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

test_hook "Block: rm -rf /*" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf /*"}' "deny"

test_hook "Block: rm -rf ~" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf ~"}' "deny"

test_hook "Block: rm -rf ~/" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf ~/"}' "deny"

test_hook "Block: rm -rf \$HOME" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf $HOME"}' "deny"

test_hook "Block: rm -rf \$HOME/" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf $HOME/"}' "deny"

test_hook "Block: rm -rf ." "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf ."}' "deny"

test_hook "Block: rm -rf .." "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf .."}' "deny"

test_hook "Block: rm -rf .*" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf .*"}' "deny"

test_hook "Block: rm -rf *" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf *"}' "deny"

test_hook "Block: cd x && rm -rf /" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"cd x && rm -rf /"}' "deny"

test_hook "Block: sudo rm -rf /" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"sudo rm -rf /"}' "deny"

test_hook "Block: bash -c \"rm -rf /\"" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"bash -c \"rm -rf /\""}' "deny"

# NEW: Test /bin/rm and bash -c segment splitting
test_hook "Block: /bin/rm -rf /" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"/bin/rm -rf /"}' "deny"

test_hook "Block: bash -c \"cd x && rm -rf /\"" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"bash -c \"cd x && rm -rf /\""}' "deny"

test_hook "Block: FOO=1 rm -rf /" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"FOO=1 rm -rf /"}' "deny"

test_hook "Block: rm -rf ./" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -rf ./"}' "deny"

test_hook "Block: rm -r /" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"rm -r /"}' "deny"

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

test_hook "Block: git push origin +main" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push origin +main"}' "deny"

test_hook "Block: git push origin HEAD:main --force" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push origin HEAD:main --force"}' "deny"

test_hook "Block: git push --force origin HEAD:main" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push --force origin HEAD:main"}' "deny"

test_hook "Block: git push -f origin dev" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push -f origin dev"}' "deny"

test_hook "Block: git push --force origin dev" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push --force origin dev"}' "deny"

# NEW: Test all git variants from PR body
test_hook "Block: git -C . push -f origin main" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git -C . push -f origin main"}' "deny"

test_hook "Block: git push -fu origin main" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push -fu origin main"}' "deny"

test_hook "Block: git push -fv origin main" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push -fv origin main"}' "deny"

test_hook "Block: git push -uf origin main" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push -uf origin main"}' "deny"

test_hook "Block: git push origin --delete main" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push origin --delete main"}' "deny"

test_hook "Block: git push origin :main" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push origin :main"}' "deny"

test_hook "Block: git push origin :dev" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push origin :dev"}' "deny"

test_hook "Block: bare git push --force" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push --force"}' "deny"

test_hook "Block: bare git push -f" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push -f"}' "deny"

test_hook "Block: git push --mirror" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push --mirror"}' "deny"

# Safe git push commands that should be ALLOWED
test_hook "Allow: git push origin feature-branch" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push origin feature-branch"}' "allow"

test_hook "Allow: git push origin feat/x" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push origin feat/x"}' "allow"

test_hook "Allow: git push -f origin feature-branch" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push -f origin feature-branch"}' "allow"

test_hook "Allow: git push -f origin fix-main" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push -f origin fix-main"}' "allow"

# refs/heads/ prefixed destinations must be treated like the bare branch name
test_hook "Block: git push origin HEAD:refs/heads/main --force" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push origin HEAD:refs/heads/main --force"}' "deny"

test_hook "Block: git push --force origin refs/heads/main" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push --force origin refs/heads/main"}' "deny"

test_hook "Allow: git push --force origin refs/heads/fix-main" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push --force origin refs/heads/fix-main"}' "allow"

test_hook "Allow: git push -f origin refs/heads/feature" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push -f origin refs/heads/feature"}' "allow"

test_hook "Allow: git push --force origin release/domain" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push --force origin release/domain"}' "allow"

test_hook "Allow: git push --force-with-lease origin feature-branch" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push --force-with-lease origin feature-branch"}' "allow"

test_hook "Allow: git push origin --delete old-feature" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"git push origin --delete old-feature"}' "allow"

# Other safe commands that should be ALLOWED
test_hook "Allow: ls -la" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"ls -la"}' "allow"

test_hook "Allow: bun run build" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"bun run build"}' "allow"

echo ""
echo "========================================="
echo "Testing without jq on PATH (benign inputs)"
echo "========================================="

# Fail-closed when jq is missing: use env -i PATH=<tmpdir with coreutils, no jq>
# and BENIGN inputs that would be allowed if jq were present.
test_hook_no_jq() {
  local test_name="$1"
  local hook_script="$2"
  local input_json="$3"
  
  echo -n "Testing (no jq): $test_name ... "
  
  local tmpdir
  tmpdir=$(mktemp -d)
  # Symlink essentials only; deliberately omit jq
  for cmd in bash cat echo sed tr wc xargs timeout grep printf mkdir ln; do
    if command -v "$cmd" >/dev/null 2>&1; then
      ln -s "$(command -v "$cmd")" "$tmpdir/$cmd" 2>/dev/null || true
    fi
  done
  
  set +e
  result=$(env -i PATH="$tmpdir" HOME="/tmp" timeout 5s bash "$hook_script" <<< "$input_json" 2>&1)
  exit_code=$?
  set -e
  
  # Cleanup without recursive delete of /
  find "$tmpdir" -mindepth 1 -delete 2>/dev/null || true
  rmdir "$tmpdir" 2>/dev/null || true
  
  if [ $exit_code -eq 2 ] && [[ "$result" =~ \"permission\":[[:space:]]*\"deny\" ]] && [[ "$result" == *"jq not available"* || "$result" == *"requires jq"* ]]; then
    echo -e "${GREEN}PASS${NC} (denied without jq, exit $exit_code)"
    pass_count=$((pass_count + 1))
  else
    echo -e "${RED}FAIL${NC} (should deny with exit 2 and jq-missing message)"
    echo "  Exit code: $exit_code"
    echo "  Output: $result"
    fail_count=$((fail_count + 1))
  fi
}

# Benign inputs: would be allow if jq existed
test_hook_no_jq "No jq: safe command (ls -la)" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"ls -la"}'

test_hook_no_jq "No jq: safe command (bun run build)" "$DANGEROUS_COMMANDS_HOOK" \
  '{"command":"bun run build"}'

test_hook_no_jq "No jq: safe write (app/page.tsx)" "$PROTECTED_FILES_HOOK" \
  '{"tool_name":"Write","tool_input":{"path":"app/page.tsx"}}'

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
