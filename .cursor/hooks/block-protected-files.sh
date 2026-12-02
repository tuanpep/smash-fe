#!/bin/bash

# Hook to block edits to protected files
# This implements the preToolUse hook for Write and Delete tools

# Read JSON input from stdin
input=$(cat)

# Extract tool name first to check if this is a Write/Delete operation
tool=$(echo "$input" | jq -r '.tool_name // .tool // empty' 2>/dev/null)

# If jq fails or is missing, fail closed with deny
if [ $? -ne 0 ]; then
  printf '{"permission":"deny","user_message":"Hook error: jq not available","agent_message":"The preToolUse hook requires jq but it is not available. Install jq or contact an administrator."}\n'
  exit 2
fi

# Parse the file path from tool_input (try multiple possible locations)
file_path=$(echo "$input" | jq -r '.tool_input.path // .tool_input.file_path // .file_path // empty' 2>/dev/null)

# If jq fails on parsing, fail closed
if [ $? -ne 0 ]; then
  printf '{"permission":"deny","user_message":"Hook error: invalid input","agent_message":"The preToolUse hook received invalid JSON input."}\n'
  exit 2
fi

# If no path was found in any location, deny Write/Delete operations
if [ -z "$file_path" ]; then
  # Only deny if this is a Write or Delete operation
  if [[ "$tool" == "Write" ]] || [[ "$tool" == "Delete" ]]; then
    printf '{"permission":"deny","user_message":"Hook error: no file path in Write/Delete","agent_message":"Write or Delete operation has no file path."}\n'
    exit 2
  fi
fi

# Check if the file is in a protected directory or is a protected file
if [[ "$file_path" =~ \.github/workflows/ ]] || \
   [[ "$file_path" =~ \.github/dependabot\.yml$ ]] || \
   [[ "$file_path" =~ \.github/CODEOWNERS$ ]] || \
   [[ "$file_path" =~ \.github/pull_request_template\.md$ ]] || \
   [[ "$file_path" =~ \.github/PULL_REQUEST_TEMPLATE ]] || \
   [[ "$file_path" =~ bun\.lock$ ]] || \
   [[ "$file_path" =~ bun\.lockb$ ]] || \
   [[ "$file_path" =~ \.cursor/hooks\.json$ ]] || \
   [[ "$file_path" =~ \.cursor/hooks/ ]] || \
   [[ "$file_path" =~ AGENTS\.md$ ]]; then
  
  # Return deny response
  jq -n \
    --arg path "$file_path" \
    '{
      "permission": "deny",
      "user_message": ("Edit blocked: " + $path + " is protected and requires approval."),
      "agent_message": ("The file \"" + $path + "\" is protected. Changes to .github/workflows/**, .github/dependabot.yml, .github/CODEOWNERS, PR templates, .cursor/hooks.json, .cursor/hooks/**, AGENTS.md, and lock files require explicit approval. If this change is authorized, ask for permission before proceeding.")
    }'
  exit 2
fi

# Allow the edit
echo '{"permission":"allow"}'
exit 0
