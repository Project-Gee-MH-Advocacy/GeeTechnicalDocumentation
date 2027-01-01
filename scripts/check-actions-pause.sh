#!/usr/bin/env bash
# Read-only. Requires authenticated GitHub CLI access to all Project Gee repositories.
set -euo pipefail
owner=Project-Gee-MH-Advocacy
repos=(
  GeeAgentMCP GeeAgentOrchestrator GeeAgentTelemetry GeeAwsInfrastructureCDK
  GeeFactCheckerOracle GeeFrontendWebApplication GeeHorizontalPromptAndRouting
  GeeLargeLanguageModelPrompts GeePrivacySafeguards GeePrivateBackend
  GeeTechnicalDocumentation GeeTestingPlatform
)
issues=0
for repo in "${repos[@]}"; do
  api="repos/$owner/$repo/actions"
  expected=false
  [[ "$repo" != GeePrivateBackend ]] || expected=true
  if ! enabled=$(gh api --hostname github.com "$api/permissions" --jq '.enabled') ||
     ! counts=$(gh api --hostname github.com "$api/workflows?per_page=100" \
       --jq '[.total_count, ([.workflows[] | select(.state == "disabled_manually")] | length),
         ([.workflows[] | select(.state == "active" and (.path == ".github/workflows/dev-web.yml" or .path == ".github/workflows/dev-workers.yml"))] | length)] | @tsv'); then
    echo "$repo could not be verified" >&2
    issues=1
    continue
  fi
  read -r total paused dev <<< "$counts"
  allowed=0
  [[ "$repo" != GeePrivateBackend ]] || allowed=2
  printf '%s  enabled=%s  paused=%s/%s\n' "$repo" "$enabled" "$paused" "$total"
  if [[ "$enabled" != "$expected" || ! "$total" =~ ^[1-9][0-9]*$ || "$dev" != "$allowed" || "$paused" != "$((total-allowed))" ]]; then
    issues=1
  fi
done
exit "$issues"
