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
  
  # Strip common prefixes: sudo, command, env VAR=val, /bin/, /usr/bin/, etc.
  # Handle env with variable assignments like "FOO=1 rm"
  cmd=$(echo "$cmd" | sed -E 's/^(sudo|command|env)[[:space:]]+//')
  cmd=$(echo "$cmd" | sed -E 's/^[A-Z_][A-Z0-9_]*=[^[:space:]]+[[:space:]]+//')
  
  # Strip leading absolute path from command (e.g., /bin/rm -> rm, /usr/bin/rm -> rm)
  cmd=$(echo "$cmd" | sed -E 's#^(/[^[:space:]]*/)?rm#rm#')
  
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
  
  # Only proceed if both flags are present (or just -r with dangerous targets)
  if ! $has_r_flag; then
    return 1
  fi
  
  # Check for dangerous targets: /, /*, ~, ~/, $HOME, $HOME/, ., .., .*, *, ./ (cwd root)
  if [[ "$cmd" =~ (^|[[:space:]])/(\*)?([[:space:]]|$) ]] || \
     [[ "$cmd" =~ (^|[[:space:]])~(/)?([[:space:]]|$) ]] || \
     [[ "$cmd" =~ (^|[[:space:]])\$HOME(/)?([[:space:]]|$) ]] || \
     [[ "$cmd" =~ (^|[[:space:]])\.\.?(\*)?([[:space:]]|$) ]] || \
     [[ "$cmd" =~ (^|[[:space:]])\*([[:space:]]|$) ]] || \
     [[ "$cmd" =~ (^|[[:space:]])\./([[:space:]]|$) ]]; then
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
  
  # Also split the inner command on && || ; |
  IFS=$'\n' read -rd '' -a inner_segments < <(echo "$inner_cmd" | sed -E 's/(&&|\|\||;|\|)/\n/g') || true
  for segment in "${inner_segments[@]}"; do
    segment=$(echo "$segment" | xargs)  # Trim whitespace
    if [ -n "$segment" ]; then
      if check_dangerous_rm "$segment"; then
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
  done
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

# Block force push to main/dev or delete push to main/dev
# Match: git push with -f, --force*, or +refspec, or --delete, or :branch targeting main/dev
if [[ "$command" =~ git[[:space:]] ]]; then
  # Normalize: handle "git -C ." or "git -C /path"
  normalized_cmd=$(echo "$command" | sed -E 's/git[[:space:]]+-C[[:space:]]+[^[:space:]]+[[:space:]]+/git /')
  
  if [[ "$normalized_cmd" =~ git[[:space:]]+push ]]; then
    has_force=false
    has_delete=false
    targets_protected=false
    bare_force=false
    
    # Check for force flags: -f, --force*, -fu, -fv, -uf, --mirror, or +refspec
    if [[ "$normalized_cmd" =~ (^|[[:space:]])(-f|-fu|-fv|-uf|--force[^[:space:]]*|--mirror)([[:space:]]|$) ]] || \
       [[ "$normalized_cmd" =~ (^|[[:space:]])\+[^[:space:]]+ ]]; then
      has_force=true
    fi
    
    # Check for delete operations: --delete or :branch
    if [[ "$normalized_cmd" =~ (^|[[:space:]])--delete([[:space:]]|$) ]] || \
       [[ "$normalized_cmd" =~ (^|[[:space:]]):(refs/heads/)?main([[:space:]]|$) ]] || \
       [[ "$normalized_cmd" =~ (^|[[:space:]]):(refs/heads/)?dev([[:space:]]|$) ]]; then
      has_delete=true
    fi
    
    # Check for bare "git push --force" or "git push -f" without branch specification
    if $has_force; then
      # Count words after "push" - if only 1-2 (flags), it's bare force push
      words_after_push=$(echo "$normalized_cmd" | sed -E 's/.*git[[:space:]]+push[[:space:]]+//' | wc -w)
      if [ "$words_after_push" -le 2 ]; then
        # Could be "git push -f" or "git push --force origin" (remote without branch)
        if [[ ! "$normalized_cmd" =~ git[[:space:]]+push[[:space:]]+(-f|-fu|-fv|-uf|--force[^[:space:]]*)[[:space:]]+origin[[:space:]]+[a-zA-Z0-9/_-]+ ]]; then
          bare_force=true
        fi
      fi
    fi
    
    # Check if destination contains main or dev (after origin, HEAD:, or +)
    # Match exact branch names: main, dev (not fix-main, main-backup, etc.)
    if [[ "$normalized_cmd" =~ (origin[[:space:]]+|origin/|HEAD:|\+)(refs/heads/)?(main|master|dev)([[:space:]]|$) ]] || \
       [[ "$normalized_cmd" =~ [[:space:]](main|master|dev)([[:space:]]|$) ]]; then
      # Ensure it's not a substring (e.g., fix-main)
      if [[ "$normalized_cmd" =~ (^|[[:space:]])origin[[:space:]]+(refs/heads/)?(main|master|dev)([[:space:]]|$) ]] || \
         [[ "$normalized_cmd" =~ (HEAD:|origin/|\+)(refs/heads/)?(main|master|dev)([[:space:]]|$) ]] || \
         [[ "$normalized_cmd" =~ [[:space:]](main|master|dev)$ ]]; then
        targets_protected=true
      fi
    fi
    
    # Deny if force pushing to protected branches, deleting protected branches, or bare force push
    if ($has_force && $targets_protected) || ($has_delete && [[ "$normalized_cmd" =~ (main|master|dev) ]]) || $bare_force; then
      jq -n \
        --arg cmd "$command" \
        '{
          "continue": false,
          "permission": "deny",
          "user_message": "Command blocked: Force push to protected branch detected.",
          "agent_message": ("The command \"" + $cmd + "\" attempts to force push to a protected branch (main/dev), delete a protected branch, or perform a bare force push. This is forbidden. Use regular push or create a new branch instead.")
        }'
      exit 2
    fi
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
