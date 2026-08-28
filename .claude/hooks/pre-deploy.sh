#!/usr/bin/env bash

set -e

PROJECT_ROOT="${CLAUDE_PROJECT_DIR:-$(pwd)}"

cd "$PROJECT_ROOT" 2>/dev/null || {
  echo "ERROR: cannot enter project root: $PROJECT_ROOT" >&2
  exit 2
}

# No package.json means there is no application here to validate — the factory
# control repo, or a non-Node project. Exit clean rather than blocking: a check
# that cannot run must never be able to deny an unrelated command.
if [ ! -f package.json ]; then
  echo "No package.json in $PROJECT_ROOT — no application to validate; skipping."
  exit 0
fi

has_script() {
  node -e "process.exit((((require('./package.json').scripts)||{})['$1'])?0:1)" 2>/dev/null
}

fail() {
  echo "ERROR: $1" >&2
  echo "Pre-deployment validation failed. Deployment blocked." >&2
  exit 2
}

echo "Running pre-deployment validation..."

# --- typecheck ---
echo "→ typecheck"
if has_script typecheck; then
  npm run typecheck || fail "typecheck failed."
else
  npx tsc --noEmit || fail "typecheck failed (npx tsc --noEmit; no typecheck script defined)."
fi

# --- lint ---
echo "→ lint"
has_script lint || fail "no lint script defined. CLAUDE.md section 13 requires lint."
npm run lint || fail "lint failed."

# --- tests ---
# Run the suite ONCE. A failing suite is a real failure, not a signal to retry:
# retrying on any non-zero exit ran a failing suite three times and hid the
# output. Only an unsupported-flag error justifies a second attempt.
echo "→ tests"
has_script test || fail "no test script defined. CLAUDE.md section 13 requires tests."

set +e
TEST_OUT=$(npm test -- --runInBand 2>&1)
TEST_RC=$?
if [ "$TEST_RC" -ne 0 ] && printf '%s' "$TEST_OUT" | grep -qiE 'unknown option|unrecognized option|invalid option|bad option'; then
  echo "  (--runInBand not supported by this runner; retrying without it)"
  TEST_OUT=$(npm test 2>&1)
  TEST_RC=$?
fi
set -e

printf '%s\n' "$TEST_OUT"
[ "$TEST_RC" -eq 0 ] || fail "tests failed."

# --- build ---
echo "→ build"
has_script build || fail "no build script defined."
npm run build || fail "build failed."

echo "Pre-deployment validation passed."
