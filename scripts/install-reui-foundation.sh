#!/usr/bin/env bash
set -euo pipefail

# ReUI is a shadcn-compatible source registry, not an npm dependency.
# components.json must contain the @reui registry before running this script.
npx shadcn@latest add @reui/c-alert-1

echo
echo "Installed the first ReUI Base UI component example."
echo "Review the generated source and adapt its tokens before using it in production pages."
