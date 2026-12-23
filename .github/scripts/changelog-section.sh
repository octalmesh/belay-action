#!/usr/bin/env bash
# Prints the CHANGELOG.md section of one version: changelog-section.sh X.Y.Z
set -euo pipefail

version="${1:?usage: changelog-section.sh X.Y.Z}"

section=$(awk -v heading="## $version" '
  $0 == heading { found = 1; next }
  found && /^## / { exit }
  found { print }
' CHANGELOG.md 2>/dev/null || true)

echo "${section:-_No changelog entries for v$version._}"
