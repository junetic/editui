#!/usr/bin/env bash
# Usage: verify.sh [extension|web]
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.."

logs=$(mktemp -d)
failed=0

check() {
  local name=$1
  shift
  if "$@" >"$logs/$name.log" 2>&1; then
    echo "ok    $name"
  else
    echo "FAIL  $name ($logs/$name.log)"
    tail -n 40 "$logs/$name.log"
    return 1
  fi
}

e2e() {
  if [[ $(uname) != Linux || -n ${DISPLAY:-} ]]; then
    # On a shared display, parallel windows would steal focus from each other.
    check e2e pnpm exec playwright test --trace off
    return
  fi
  local shards=3 pids=() status=0 i pid
  for ((i = 1; i <= shards; i++)); do
    check "e2e-$i" xvfb-run -a pnpm exec playwright test --trace off \
      --fully-parallel --shard="$i/$shards" --output "test-results/shard-$i" &
    pids+=($!)
  done
  for pid in "${pids[@]}"; do wait "$pid" || status=1; done
  return "$status"
}

case ${1:-extension} in
  extension)
    check typecheck pnpm typecheck & types=$!
    check unit pnpm test & unit=$!
    wait "$types" || failed=1
    wait "$unit" || failed=1
    check build-firefox pnpm build:firefox || failed=1
    # E2E loads the Chrome build, so never run it against a stale one.
    if check build-chrome pnpm build; then
      e2e || failed=1
    else
      echo "SKIP  e2e (Chrome build failed)"
      failed=1
    fi
    ;;
  web)
    check typecheck-web pnpm typecheck:web || failed=1
    check build-web pnpm build:web || failed=1
    ;;
  *)
    echo "Usage: verify.sh [extension|web]" >&2
    exit 2
    ;;
esac

exit "$failed"
