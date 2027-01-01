#!/usr/bin/env bash
# Read only. Repository-level disablement blocks both existing and future workflows.
set -euo pipefail
owner=Project-Gee-MH-Advocacy
repos=(
  GeeAgentFactChecker GeeAgentMCP GeeAgentOrchestrator
  GeeAgentTelemetry GeeAwsInfrastructureCDK GeeBackendService
  GeeFrontendWebApplication GeeLargeLanguageModelPrompts GeePrivacySafeguards
  GeeTechnicalDocumentation GeeTestingPlatform
)
# Check superseded repositories separately while they remain accessible.
inventory=$(gh api --hostname github.com --paginate "users/$owner/repos?per_page=100" --jq '.[].name')
# Also check private repositories visible to the authenticated maintainer.
accessible=$(gh api --hostname github.com --paginate "user/repos?per_page=100" --jq '.[] | select(.owner.login=="Project-Gee-MH-Advocacy") | .name')
for legacy in GeePrivateBackend GeeHorizontalPromptAndRouting; do
  if grep -Fxq "$legacy" <<< "$inventory
$accessible"; then
    repos+=("$legacy")
  fi
done
issues=0
for repo in "${repos[@]}"; do
  api="repos/$owner/$repo/actions"
  if ! enabled=$(gh api --hostname github.com "$api/permissions" --jq '[.enabled,.allowed_actions,.sha_pinning_required] | @tsv') ||
     ! states=$(gh api --hostname github.com --paginate "$api/workflows?per_page=100" \
       --jq '.workflows[] | [.state,.path] | @tsv'); then
    echo "$repo could not be verified" >&2
    issues=1
    continue
  fi
  expected=false
  wanted=''
  if [[ "$repo" == GeeBackendService ]]; then
    expected=true
    wanted=$(printf '%s\n' .github/workflows/dev-web.yml .github/workflows/dev-workers.yml)
    if [[ "$enabled" != $'true\tselected\ttrue' ]] ||
       ! gh api --hostname github.com "repos/$owner/$repo" --jq '[.private,.default_branch] | @tsv' | grep -Fxq $'true\tmain'; then
      echo "Check private visibility, main branch, action allowlist and SHA pinning" >&2
      issues=1
    fi
  fi
  active=$(awk '$1=="active" {print $2}' <<< "$states" | LC_ALL=C sort)
  paused=$(awk '$1=="disabled_manually" {n++} END {print n+0}' <<< "$states")
  printf '%s  enabled=%s  manually disabled=%s\n' "$repo" "${enabled%%$'\t'*}" "$paused"
  # The Fact Checker ships without workflows. A successful empty list is valid only when Actions is off.
  if [[ "$repo" == GeeAgentFactChecker && -z "$states" && "${enabled%%$'\t'*}" == false ]]; then
    continue
  fi
  if [[ "${enabled%%$'\t'*}" != "$expected" || "$active" != "$wanted" || -z "$states" ]] ||
     grep -Evq '^(disabled_manually|active)[[:space:]]' <<< "$states"; then
    echo "Unexpected permissions or workflow states for $repo" >&2
    issues=1
  fi
done
exit "$issues"
