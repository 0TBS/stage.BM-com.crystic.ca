#!/usr/bin/env bash

set -e

PROJECT_ROOT="${CLAUDE_PROJECT_DIR:-$(pwd)}"

PACKAGE_JSON="$PROJECT_ROOT/package.json"

if [ ! -f "$PACKAGE_JSON" ]; then
  exit 0
fi

echo "Checking mandatory technology stack..."

# Prohibited dependencies, per CLAUDE.md section 2.
# Each entry is "<grep pattern>|<message>".
#
# Deliberately NOT checked: @aws-sdk/client-s3 and related S3 clients.
# Section 2 prohibits AWS S3 as image storage, not the S3 protocol. Backblaze
# B2 is S3-compatible and the AWS SDK is the standard client for it, so
# blocking it here would block the mandated storage integration.
PROHIBITED=(
  '"firebase|Firebase is not permitted by the Autonomous SaaS Factory.'
  '"@firebase/|Firebase packages are not permitted by the Autonomous SaaS Factory.'
  '"@vercel/|Vercel packages are not permitted by the Autonomous SaaS Factory.'
  '"vercel"[[:space:]]*:|The Vercel CLI is not permitted by the Autonomous SaaS Factory. Hosting is Railway.'
  '"@neondatabase/|Neon is not permitted as the primary database. Use Supabase PostgreSQL.'
  '"@planetscale/|PlanetScale is not permitted as the primary database. Use Supabase PostgreSQL.'
  '"@wordpress/|WordPress packages are not permitted as application dependencies.'
  '"wpapi"|WordPress client libraries are not permitted as application dependencies.'
)

FAILED=0

for entry in "${PROHIBITED[@]}"; do
  pattern="${entry%%|*}"
  message="${entry#*|}"
  if grep -qiE "$pattern" "$PACKAGE_JSON"; then
    echo "ERROR: $message" >&2
    FAILED=1
  fi
done

if [ "$FAILED" -ne 0 ]; then
  echo "See CLAUDE.md section 2 for the full list of prohibited substitutions." >&2
  exit 2
fi

echo "Stack validation passed."
