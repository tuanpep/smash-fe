#!/bin/bash

# Hook to block edits to protected files
# This implements the afterFileEdit hook for the Cursor agent

# Read JSON input from stdin
input=$(cat)

# Parse the file path from the JSON input
file_path=$(echo "$input" | jq -r '.file_path // empty')

# Check if the file is in a protected directory or is a protected file
if [[ "$file_path" =~ ^.*/\.github/workflows/.* ]] || \
   [[ "$file_path" =~ ^.*/.github/CODEOWNERS$ ]] || \
   [[ "$file_path" =~ ^.*/bun\.lock$ ]] || \
   [[ "$file_path" =~ ^.*/bun\.lockb$ ]]; then
  
  # Return error response - this will fail the edit
  cat << EOF
{
  "continue": false,
  "user_message": "Edit blocked: $file_path is protected and requires approval.",
  "agent_message": "The file '$file_path' is protected. Changes to .github/workflows/**, .github/CODEOWNERS, and lock files require explicit approval. If this change is authorized, ask for permission before proceeding."
}
EOF
  exit 2
fi

# Allow the edit
cat << EOF
{
  "continue": true
}
EOF
exit 0
