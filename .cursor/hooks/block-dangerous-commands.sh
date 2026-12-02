#!/bin/bash

# Hook to block dangerous shell commands
# This implements the beforeShellExecution hook for the Cursor agent

# Read JSON input from stdin
input=$(cat)

# Parse the command from the JSON input
command=$(echo "$input" | jq -r '.command // empty')

# If jq fails or is missing, fail open with allow
if [ $? -ne 0 ] || [ -z "$command" ]; then
  echo '{"permission":"allow"}'
  exit 0
fi

# Helper function to check if an argument is a dangerous path
# Dangerous paths: /, ~, $HOME, . (as whole argument), or * (as whole argument)
is_dangerous_rm_target() {
  local arg="$1"
  [[ "$arg" == "/" ]] || \
  [[ "$arg" == "~" ]] || \
  [[ "$arg" == '$HOME' ]] || \
  [[ "$arg" == "\$HOME" ]] || \
  [[ "$arg" == "." ]] || \
  [[ "$arg" == "*" ]]
}

# Parse rm command for dangerous patterns
if [[ "$command" =~ ^rm[[:space:]] ]]; then
  # Check for -rf, -Rf, -fr, -Fr, or split -r -f flags in any order
  has_r_flag=false
  has_f_flag=false
  dangerous_target=false
  
  # Check if command contains -r or -R flag
  if [[ "$command" =~ (^|[[:space:]])-(r|R) ]] || [[ "$command" =~ (^|[[:space:]])-[^[:space:]]*[rR] ]]; then
    has_r_flag=true
  fi
  
  # Check if command contains -f or -F flag
  if [[ "$command" =~ (^|[[:space:]])-(f|F) ]] || [[ "$command" =~ (^|[[:space:]])-[^[:space:]]*[fF] ]]; then
    has_f_flag=true
  fi
  
  # Check if command contains dangerous targets (as whole words in the original command)
  # We need to check the original command string to avoid shell expansion
  if [[ "$command" =~ (^|[[:space:]])/([ [:space:]]|$) ]] || \
     [[ "$command" =~ (^|[[:space:]])~([ [:space:]]|$) ]] || \
     [[ "$command" =~ (^|[[:space:]])\$HOME([ [:space:]]|$) ]] || \
     [[ "$command" =~ (^|[[:space:]])\.([ [:space:]]|$) ]] || \
     [[ "$command" =~ (^|[[:space:]])\*([ [:space:]]|$) ]]; then
    dangerous_target=true
  fi
  
  # Block if both -r and -f flags are present and target is dangerous
  if $has_r_flag && $has_f_flag && $dangerous_target; then
    jq -n \
      --arg cmd "$command" \
      '{
        "continue": false,
        "permission": "deny",
        "user_message": "Command blocked: Dangerous rm -rf detected.",
        "agent_message": ("The command \"" + $cmd + "\" uses \"rm -rf\" with a dangerous path that could delete the repository or critical directories. This command is blocked. If you need to delete specific files, use targeted rm commands instead.")
      }'
    exit 2
  fi
fi

# Block force push to main or protected branches
# Match: git push with -f, --force, or --force-with-lease targeting main/master
if [[ "$command" =~ git[[:space:]]+push ]]; then
  has_force=false
  targets_protected_branch=false
  
  # Check for force flags
  if [[ "$command" =~ (^|[[:space:]])(-f|--force|--force-with-lease)([[:space:]]|$) ]]; then
    has_force=true
  fi
  
  # Check if targeting main or master
  if [[ "$command" =~ (origin[[:space:]]+main|origin[[:space:]]+master|origin/main|origin/master) ]]; then
    targets_protected_branch=true
  fi
  
  if $has_force && $targets_protected_branch; then
    jq -n \
      --arg cmd "$command" \
      '{
        "continue": false,
        "permission": "deny",
        "user_message": "Command blocked: Force push to protected branch detected.",
        "agent_message": ("The command \"" + $cmd + "\" attempts to force push to a protected branch (main/master). This is forbidden. Use regular push or create a new branch instead.")
      }'
    exit 2
  fi
fi

# Block generic dangerous patterns
if [[ "$command" =~ dd[[:space:]]+if=/dev/(zero|random) ]]; then
  jq -n \
    --arg cmd "$command" \
    '{
      "continue": false,
      "permission": "deny",
      "user_message": "Command blocked: Dangerous system command detected.",
      "agent_message": ("The command \"" + $cmd + "\" contains a dangerous pattern that could harm the system. This command is blocked.")
    }'
  exit 2
fi

# Allow the command
echo '{"permission":"allow"}'
exit 0
