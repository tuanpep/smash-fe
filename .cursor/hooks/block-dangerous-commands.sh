#!/bin/bash

# Hook to block dangerous shell commands
# This implements the beforeShellExecution hook for the Cursor agent

# Read JSON input from stdin
input=$(cat)

# Parse the command from the JSON input
command=$(echo "$input" | jq -r '.command // empty')

# Block repository deletion commands
if [[ "$command" =~ rm[[:space:]]+-rf[[:space:]]+(/|\.|~|\$HOME|/agent) ]] || \
   [[ "$command" =~ rm[[:space:]]+-fr[[:space:]]+(/|\.|~|\$HOME|/agent) ]]; then
  cat << EOF
{
  "continue": false,
  "permission": "deny",
  "user_message": "Command blocked: Dangerous rm -rf detected.",
  "agent_message": "The command '$command' uses 'rm -rf' with a dangerous path that could delete the repository or critical directories. This command is blocked. If you need to delete specific files, use targeted rm commands instead."
}
EOF
  exit 2
fi

# Block force push to main or protected branches
if [[ "$command" =~ git[[:space:]]+push.*--force ]] && \
   [[ "$command" =~ (origin[[:space:]]+main|origin[[:space:]]+master|origin/main|origin/master) ]]; then
  cat << EOF
{
  "continue": false,
  "permission": "deny",
  "user_message": "Command blocked: Force push to protected branch detected.",
  "agent_message": "The command '$command' attempts to force push to a protected branch (main/master). This is forbidden. Use regular push or create a new branch instead."
}
EOF
  exit 2
fi

# Block generic dangerous patterns
if [[ "$command" =~ dd[[:space:]]+if=/dev/(zero|random) ]]; then
  cat << EOF
{
  "continue": false,
  "permission": "deny",
  "user_message": "Command blocked: Dangerous system command detected.",
  "agent_message": "The command '$command' contains a dangerous pattern that could harm the system. This command is blocked."
}
EOF
  exit 2
fi

# Allow the command
cat << EOF
{
  "continue": true,
  "permission": "allow"
}
EOF
exit 0
