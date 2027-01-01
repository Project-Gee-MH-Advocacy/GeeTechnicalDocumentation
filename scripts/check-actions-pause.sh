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
# This public repository preserves prior builds and stays outside the active index.
repos+=(GeeAgentFactCheckerArchive)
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
  visibility=public
  if [[ "$repo" == GeePrivacySafeguards || "$repo" == GeeLargeLanguageModelPrompts ]]; then
    visibility=private
  fi
  if ! actual=$(gh api --hostname github.com "repos/$owner/$repo" --jq '.visibility + "/" + .default_branch') ||
     [[ "$actual" != "$visibility/main" ]]; then
    echo "$repo has unexpected visibility or default branch" >&2
    issues=1
  fi
  if [[ "$repo" == GeeBackendService ]]; then
    expected=true
    wanted=$(printf '%s\n' .github/workflows/dev-web.yml .github/workflows/dev-workers.yml .github/workflows/public-contract.yml)
    if [[ "$enabled" != $'true\tselected\ttrue' ]]; then
      echo "Check the backend action allowlist and SHA pinning" >&2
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
