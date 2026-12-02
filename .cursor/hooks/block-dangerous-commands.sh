#!/bin/bash

# Hook to block dangerous shell commands
# This implements the beforeShellExecution hook for the Cursor agent

# Read JSON input from stdin
input=$(cat)

# Parse the command from the JSON input
command=$(echo "$input" | jq -r '.command // empty' 2>/dev/null)

# If jq fails or is missing, fail closed with deny
if [ $? -ne 0 ]; then
  printf '{"permission":"deny","user_message":"Hook error: jq not available","agent_message":"The beforeShellExecution hook requires jq but it is not available. Install jq or contact an administrator."}\n'
  exit 2
fi

# If no command, fail closed
if [ -z "$command" ]; then
  printf '{"permission":"deny","user_message":"Hook error: no command in input","agent_message":"The beforeShellExecution hook received input with no command."}\n'
  exit 2
fi

# Function to check if a string contains a dangerous rm invocation
# Checks for rm with -r/-R and -f/-F flags (any order/split) and dangerous targets
check_dangerous_rm() {
  local cmd="$1"
  
  # Strip common prefixes: sudo, command, env, /bin/, /usr/bin/, etc.
  cmd=$(echo "$cmd" | sed -E 's/^(sudo|command|env|\/bin\/|\/usr\/bin\/|\/sbin\/|\/usr\/sbin\/)[[:space:]]+//')
  
  # Check if this is an rm command
  if [[ ! "$cmd" =~ ^rm[[:space:]] ]]; then
    return 1  # Not an rm command
  fi
  
  # Check for -r or -R flag
  has_r_flag=false
  if [[ "$cmd" =~ (^|[[:space:]])-(r|R)([[:space:]]|$) ]] || [[ "$cmd" =~ (^|[[:space:]])-[^[:space:]]*[rR] ]]; then
    has_r_flag=true
  fi
  
  # Check for -f or -F flag
  has_f_flag=false
  if [[ "$cmd" =~ (^|[[:space:]])-(f|F)([[:space:]]|$) ]] || [[ "$cmd" =~ (^|[[:space:]])-[^[:space:]]*[fF] ]]; then
    has_f_flag=true
  fi
  
  # Only proceed if both flags are present
  if ! $has_r_flag || ! $has_f_flag; then
    return 1
  fi
  
  # Check for dangerous targets: /, /*, ~, ~/, $HOME, $HOME/, ., .., .*, *
  if [[ "$cmd" =~ (^|[[:space:]])/(\*)?([[:space:]]|$) ]] || \
     [[ "$cmd" =~ (^|[[:space:]])~(/)?([[:space:]]|$) ]] || \
     [[ "$cmd" =~ (^|[[:space:]])\$HOME(/)?([[:space:]]|$) ]] || \
     [[ "$cmd" =~ (^|[[:space:]])\.\.?(\*)?([[:space:]]|$) ]] || \
     [[ "$cmd" =~ (^|[[:space:]])\*([[:space:]]|$) ]]; then
    return 0  # Dangerous rm found
  fi
  
  return 1  # Not dangerous
}

# Split command on common separators and check each segment
# Save original command for error message
original_command="$command"

# First, check for bash -c "..." or sh -c "..." patterns
if [[ "$command" =~ (bash|sh)[[:space:]]+-c[[:space:]]+[\"\']([^\"\']+)[\"\'] ]]; then
  inner_cmd="${BASH_REMATCH[2]}"
  if check_dangerous_rm "$inner_cmd"; then
    jq -n \
      --arg cmd "$original_command" \
      '{
        "continue": false,
        "permission": "deny",
        "user_message": "Command blocked: Dangerous rm -rf detected.",
        "agent_message": ("The command \"" + $cmd + "\" contains \"rm -rf\" with a dangerous path that could delete the repository or critical directories. This command is blocked.")
      }'
    exit 2
  fi
fi

# Split on &&, ||, ;, | and newlines
IFS=$'\n' read -rd '' -a segments < <(echo "$command" | sed -E 's/(&&|\|\||;|\|)/\n/g') || true

# Check each segment
for segment in "${segments[@]}"; do
  segment=$(echo "$segment" | xargs)  # Trim whitespace
  if [ -n "$segment" ]; then
    if check_dangerous_rm "$segment"; then
      jq -n \
        --arg cmd "$original_command" \
        '{
          "continue": false,
          "permission": "deny",
          "user_message": "Command blocked: Dangerous rm -rf detected.",
          "agent_message": ("The command \"" + $cmd + "\" contains \"rm -rf\" with a dangerous path that could delete the repository or critical directories. This command is blocked. If you need to delete specific files, use targeted rm commands instead.")
        }'
      exit 2
    fi
  fi
done

# Block force push to main or protected branches
# Match: git push with -f, --force*, or +refspec targeting main/master
if [[ "$command" =~ git[[:space:]]+push ]]; then
  has_force=false
  targets_protected_branch=false
  
  # Check for force flags: -f, --force*, or +refspec
  if [[ "$command" =~ (^|[[:space:]])(-f|--force[^[:space:]]*)([[:space:]]|$) ]] || \
     [[ "$command" =~ (^|[[:space:]])\+[^[:space:]]+ ]]; then
    has_force=true
  fi
  
  # Check if destination contains main or master (after origin, HEAD:, or +)
  # Match: origin main, origin/main, HEAD:main, +main, etc.
  if [[ "$command" =~ (origin[[:space:]]+|origin/|HEAD:|^\+).*[[:space:]]*(main|master)([[:space:]]|$) ]] || \
     [[ "$command" =~ [[:space:]]+(main|master)[[:space:]]*$ ]]; then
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
