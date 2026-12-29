#!/usr/bin/env bash
set -euo pipefail

# Install the shared ReUI Alert primitive first. The free c-alert-1 example
# imports this source component from @/components/reui/alert.
npx shadcn@latest add @reui/alert
npx shadcn@latest add @reui/c-alert-1

echo
echo "ReUI Alert primitive and free example installed."
echo "Review the generated source and align it with HSJA tokens before broad reuse."
