#!/bin/bash

# Hook to block edits to protected files
# This implements the preToolUse hook for Write and Delete tools

# Read JSON input from stdin
input=$(cat)

# Parse the file path from tool_input
file_path=$(echo "$input" | jq -r '.tool_input.path // empty')

# If jq fails or is missing, fail open with allow
if [ $? -ne 0 ] || [ -z "$file_path" ]; then
  echo '{"permission":"allow"}'
  exit 0
fi

# Check if the file is in a protected directory or is a protected file
if [[ "$file_path" =~ \.github/workflows/ ]] || \
   [[ "$file_path" =~ \.github/CODEOWNERS$ ]] || \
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
      "agent_message": ("The file \"" + $path + "\" is protected. Changes to .github/workflows/**, .github/CODEOWNERS, .cursor/hooks.json, .cursor/hooks/**, AGENTS.md, and lock files require explicit approval. If this change is authorized, ask for permission before proceeding.")
    }'
  exit 2
fi

# Allow the edit
echo '{"permission":"allow"}'
exit 0
