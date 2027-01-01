#!/usr/bin/env bash
# Read only. Repository-level disablement blocks both existing and future workflows.
set -euo pipefail
owner=Project-Gee-MH-Advocacy
repos=(
  GeeAgentMCP GeeAgentOrchestrator GeeAgentTelemetry GeeAwsInfrastructureCDK
  GeeBackendService GeeFactCheckerOracle GeeFrontendWebApplication
  GeeHorizontalPromptAndRouting GeeLargeLanguageModelPrompts GeePrivacySafeguards
  GeeTechnicalDocumentation GeeTestingPlatform
)
# Retain coverage of the former backend without listing it as an active component.
legacy=(GeePrivateBackend)
issues=0
for repo in "${repos[@]}" "${legacy[@]}"; do
  api="repos/$owner/$repo/actions"
  if ! enabled=$(gh api --hostname github.com "$api/permissions" --jq '.enabled'); then
    printf '%s  could not verify Actions permissions\n' "$repo" >&2
    issues=1
    continue
  fi
  if ! active=$(gh api --hostname github.com --paginate "$api/workflows?per_page=100" \
    --jq '.workflows[] | select(.state == "active") | .path'); then
    printf '%s  could not inspect workflows\n' "$repo" >&2
    issues=1
    continue
  fi
  printf '%s  enabled=%s\n' "$repo" "$enabled"
  if [[ -n "$active" ]]; then
    printf '  Active workflow definitions (subject to repository permissions)\n%s\n' "$active"
  fi
  if [[ "$enabled" != false ]]; then
    issues=1
  fi
done
exit "$issues"
