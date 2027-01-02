#!/usr/bin/env bash
# Offline regression cases. No GitHub credentials or network.
set -euo pipefail
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cat >"$tmp/gh" <<'FAKE'
#!/usr/bin/env bash
case "$*" in
  *GeeBackendService/actions/permissions*)
    if [[ $CASE == off ]]; then echo false; else printf 'true\tselected\ttrue\n'; fi ;;
  *GeeBackendService/actions/workflows*)
    printf 'active\t.github/workflows/dev-web.yml\n'
    [[ $CASE == missing ]] || printf 'active\t.github/workflows/dev-workers.yml\n'
    [[ $CASE == no_contract ]] || printf 'active\t.github/workflows/public-contract.yml\n'
    if [[ $CASE == extra ]]; then printf 'active\t.github/workflows/agent.yml\n'; fi ;;
  *GeeBackendService*)
    if [[ $CASE == backend_private ]]; then echo private/main; else echo public/main; fi ;;
  *GeeAgentFactCheckerArchive*) echo 'Audit queried a deleted repository' >&2; exit 1 ;;
  *GeeAgentBusinessLogicImpl/actions/permissions*)
    if [[ $CASE == logic_enabled ]]; then echo true; else echo false; fi ;;
  *GeeAgentBusinessLogicImpl/actions/workflows*) exit 0 ;;
  *GeeAgentIntegrationTests/actions/permissions*)
    if [[ $CASE == integration_enabled ]]; then echo true; else echo false; fi ;;
  *GeeAgentIntegrationTests/actions/workflows*)
    if [[ $CASE == integration_active ]]; then printf 'active\t.github/workflows/test.yml\n'; fi ;;
  *GeeAgentPatientJourneyTests/actions/permissions*)
    if [[ $CASE == journeys_enabled ]]; then echo true; else echo false; fi ;;
  *GeeAgentPatientJourneyTests/actions/workflows*)
    if [[ $CASE == journeys_active ]]; then printf 'active\t.github/workflows/test.yml\n'; fi ;;
  *ProjectGeeKiroCrew/actions/permissions*)
    if [[ $CASE == crew_enabled ]]; then echo true; else echo false; fi ;;
  *ProjectGeeKiroCrew/actions/workflows*)
    if [[ $CASE == dashboard_active ]]; then printf 'active\t.github/workflows/test.yml\n'; fi ;;
  *GeeDeveloperTools/actions/workflows*) exit 0 ;;
  *GeeRemoteProcedureCallContracts/actions/workflows*)
    if [[ $CASE == contracts_active ]]; then printf 'active\t.github/workflows/test.yml\n'; fi ;;
  *GeeAgentFactChecker/actions/permissions*)
    if [[ $CASE == checker_missing ]]; then exit 1; fi
    if [[ $CASE == checker_enabled ]]; then echo true; else echo false; fi ;;
  *GeeAgentFactChecker/actions/workflows*)
    if [[ $CASE == checker_unreadable ]]; then exit 1; fi
    if [[ $CASE == checker_active ]]; then printf 'active\t.github/workflows/test.yml\n'; fi ;;
  */permissions*) echo false ;;
  */workflows*)
    if [[ $CASE == unreadable ]]; then exit 1; fi
    printf 'disabled_manually\t.github/workflows/test.yml\n' ;;
  *GeePrivacySafeguards*)
    if [[ $CASE == privacy_private ]]; then echo private/main; else echo public/main; fi ;;
  *GeeLargeLanguageModelPrompts*)
    if [[ $CASE == prompts_private ]]; then echo private/main; else echo public/main; fi ;;
  *GeeDeveloperTools*)
    if [[ $CASE == portal_private ]]; then echo private/main; else echo public/main; fi ;;
  *repos/Project-Gee-MH-Advocacy/Gee*|*repos/Project-Gee-MH-Advocacy/ProjectGeeKiroCrew*) echo public/main ;;
  *) exit 1 ;;
esac
FAKE
chmod +x "$tmp/gh"
export PATH="$tmp:$PATH"
CASE=valid bash check-actions-pause.sh >/dev/null
for scenario in off missing no_contract extra checker_missing backend_private privacy_private prompts_private \
  unreadable checker_enabled checker_unreadable checker_active logic_enabled contracts_active \
  integration_active integration_enabled journeys_active journeys_enabled crew_enabled dashboard_active portal_private; do
  if CASE="$scenario" bash check-actions-pause.sh >/dev/null 2>&1; then
    echo "Audit accepted $scenario" >&2
    exit 1
  fi
done
echo 'Twenty-two offline Actions audit scenarios passed'
