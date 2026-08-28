#!/usr/bin/env bash

set -e

PROJECT_ROOT="${CLAUDE_PROJECT_DIR:-$(pwd)}"

cd "$PROJECT_ROOT" 2>/dev/null || exit 0
git rev-parse --git-dir >/dev/null 2>&1 || exit 0

echo "Checking for obvious secret leakage..."

# Only added lines. Context and removed lines are not being introduced by this
# commit, and scanning them produces failures nobody can act on.
ADDED=$(git diff --cached --no-color -U0 | grep -E '^\+' | grep -vE '^\+\+\+' || true)

if [ -z "$ADDED" ]; then
  echo "Secret validation passed."
  exit 0
fi

# A credential name alone is not a leak: reading process.env.SUPABASE_SERVICE_ROLE_KEY
# is the mandated server-side pattern. A leak is a name ASSIGNED a real-looking
# value, so require an assignment followed by at least 12 credential-ish characters.
# *TOKEN covers CF_API_TOKEN, GITHUB_TOKEN, RAILWAY_TOKEN and anything else ending
# that way. An earlier version listed ACCESS_TOKEN and API_KEY but not API_TOKEN, so
# CF_API_TOKEN — the variable this factory tells people to set — passed unnoticed.
NAME='(SUPABASE_SERVICE_ROLE[A-Z_]*|AWS_SECRET[A-Z_]*|B2_APP_KEY|B2_KEY_ID|[A-Z_]*SECRET[A-Z_]*|[A-Z_]*API_KEY|[A-Z_]*TOKEN|[A-Z_]*PASSWORD|[A-Z_]*PRIVATE_KEY|[A-Z_]*CREDENTIAL[A-Z_]*)'
# The name may be quoted, as in a JSON key: "API_KEY": "..."
ASSIGN='["'"'"'`]?[[:space:]]*[=:][[:space:]]*'
VALUE='["'"'"'`]?[A-Za-z0-9_./+-]{12,}'

# Reading a credential from the environment is the mandated pattern, not a leak.
INDIRECT='(process\.env|import\.meta\.env|Deno\.env|os\.environ|ENV\[|\$\{|\$[A-Z_]+|<[A-Za-z_-]+>)'

# Placeholder words must stand as their own token. Matching them anywhere lets a
# real credential through whenever one happens to contain the substring — the AWS
# documentation key ends in EXAMPLEKEY and is otherwise indistinguishable from live.
PLACEHOLDER='(^|[^A-Za-z0-9])(your|xxx+|changeme|change-me|placeholder|example|sample|replace-?me|dummy|redacted|foo|bar|test)([^A-Za-z0-9]|$)'

HITS=$(printf '%s\n' "$ADDED" \
  | grep -EI "${NAME}${ASSIGN}${VALUE}" \
  | grep -viE "$INDIRECT" \
  | grep -viE "$PLACEHOLDER" || true)

# Private keys are pasted as PEM blocks, not as assignments.
PEM=$(printf '%s\n' "$ADDED" | grep -EI 'BEGIN [A-Z ]*PRIVATE KEY' || true)

# Some credentials are recognisable by shape alone, with no variable name attached —
# a token pasted into a comment, a doc, or a config value under an unexpected key.
SHAPE=$(printf '%s\n' "$ADDED" | grep -EIo '(cfut_|cfat_|sk_live_|xoxb-|ghp_|gho_|github_pat_)[A-Za-z0-9_-]{16,}' | cut -c1-12 || true)

if [ -n "$HITS" ] || [ -n "$PEM" ] || [ -n "$SHAPE" ]; then
  echo "ERROR: Potential secret detected in staged changes." >&2

  # Report the credential names only. Never print the values.
  if [ -n "$HITS" ]; then
    printf '%s\n' "$HITS" | grep -oE "$NAME" | sort -u | while read -r n; do
      echo "  $n is assigned a literal value (value withheld)" >&2
    done
  fi
  [ -n "$PEM" ] && echo "  a PEM private key block is being committed" >&2
  if [ -n "$SHAPE" ]; then
    printf '%s\n' "$SHAPE" | sort -u | while read -r p; do
      echo "  a credential matching the '${p}…' format appears in the diff" >&2
    done
  fi

  echo "Move the value to the environment and commit a reference instead." >&2
  echo "See CLAUDE.md section 4 and section 12." >&2
  exit 2
fi

echo "Secret validation passed."
