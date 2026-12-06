#!/usr/bin/env bash
# Build the product in a worktree for a walk, with the local stack's public values baked in, and stamp the build with the
# commit it was built from (.next/AUDIT_SHA), which the walk's gate (audit/perjalanan/gerbang.mjs) reads.
#   audit/perjalanan/bangun-app.sh <worktree>
# The stack must be up (the NEXT_PUBLIC_* values are baked in at build). Synthetic local values only.
set -euo pipefail
W="${1:?usage: bangun-app.sh <worktree>}"
cd "$W"
eval "$(npx --no-install supabase status -o env 2>/dev/null | grep -E '^(API_URL|ANON_KEY)=')"
[ -n "${API_URL:-}" ] && [ -n "${ANON_KEY:-}" ] || { echo "INFRA (stack): the local stack gave no API_URL/ANON_KEY" >&2; exit 3; }
SHA="$(git rev-parse HEAD)"
NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_SUPABASE_URL="$API_URL" NEXT_PUBLIC_SUPABASE_ANON_KEY="$ANON_KEY" \
  NEXT_PUBLIC_APP_URL=http://127.0.0.1:3999 PINTAR_BUILD_SHA="$SHA" npm run build
echo "$SHA" > .next/AUDIT_SHA
echo "bangun-app: $W built and stamped $SHA"
