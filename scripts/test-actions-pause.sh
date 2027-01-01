#!/usr/bin/env bash
# Offline regression cases. No GitHub credentials or network.
set -euo pipefail
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cat >"$tmp/gh" <<'FAKE'
#!/usr/bin/env bash
case "$*" in
  *repos\?per_page=100*)
    case "$CASE" in
      legacy) echo GeePrivateBackend ;;
      horizontal) echo GeeHorizontalPromptAndRouting ;;
      *) echo GeeBackendService ;;
    esac ;;
  *GeeBackendService/actions/permissions*)
    if [[ $CASE == off ]]; then echo false; else printf 'true\tselected\ttrue\n'; fi ;;
  *GeeBackendService/actions/workflows*)
    printf 'active\t.github/workflows/dev-web.yml\n'
    [[ $CASE == missing ]] || printf 'active\t.github/workflows/dev-workers.yml\n'
    if [[ $CASE == extra ]]; then printf 'active\t.github/workflows/agent.yml\n'; fi ;;
  *GeeBackendService*) printf 'true\tmain\n' ;;
  *GeePrivateBackend/actions/permissions*)
    if [[ $CASE == legacy ]]; then echo true; else echo false; fi ;;
  *GeeHorizontalPromptAndRouting/actions/permissions*) echo true ;;
  *GeeAgentFactChecker/actions/permissions*)
    if [[ $CASE == checker_enabled ]]; then echo true; else echo false; fi ;;
  *GeeAgentFactChecker/actions/workflows*)
    if [[ $CASE == checker_unreadable ]]; then exit 1; fi
    if [[ $CASE == checker_active ]]; then printf 'active\t.github/workflows/test.yml\n'; fi ;;
  */permissions*) echo false ;;
  */workflows*)
    if [[ $CASE == unreadable ]]; then exit 1; fi
    printf 'disabled_manually\t.github/workflows/test.yml\n' ;;
  *) exit 1 ;;
esac
FAKE
chmod +x "$tmp/gh"
export PATH="$tmp:$PATH"
CASE=valid bash check-actions-pause.sh >/dev/null
for scenario in off missing extra legacy horizontal unreadable checker_enabled checker_unreadable checker_active; do
  if CASE="$scenario" bash check-actions-pause.sh >/dev/null 2>&1; then
    echo "Audit accepted $scenario" >&2
    exit 1
  fi
done
echo 'Ten offline Actions audit scenarios passed'
