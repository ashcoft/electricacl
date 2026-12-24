#!/usr/bin/env bash
# Capture the API state that the GitHub Pages demo ships. The real engine runs
# against the seed data, so the numbers on the public site come from the same
# code path as a local install.
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
out=${1:-"$root/frontend/public/demo"}
port=${DEMO_PORT:-8099}
password=${DEMO_PASSWORD:-demo-snapshot-password}

cargo build --release --manifest-path "$root/backend/Cargo.toml"

work=$(mktemp -d)
server_pid=''
cleanup() {
  if [[ -n $server_pid ]]; then
    kill "$server_pid" 2>/dev/null || true
  fi
  rm -rf "$work"
}
trap cleanup EXIT

mkdir -p "$work/data" "$work/static" "$out"

PORT=$port DATA_DIR="$work/data" STATIC_DIR="$work/static" \
  AUTH_USERNAME=demo AUTH_PASSWORD=$password \
  "$root/backend/target/release/electricacl" &
server_pid=$!

for _ in $(seq 1 100); do
  curl -fsS "http://127.0.0.1:$port/api/health" >/dev/null 2>&1 && break
  sleep 0.2
done

jar="$work/cookies"
curl -fsS -c "$jar" -H 'Content-Type: application/json' \
  -d "{\"username\":\"demo\",\"password\":\"$password\",\"cap_token\":null}" \
  "http://127.0.0.1:$port/api/auth/login" >/dev/null

curl -fsS -b "$jar" "http://127.0.0.1:$port/api/state" -o "$out/state.json"
curl -fsS -b "$jar" "http://127.0.0.1:$port/api/cable/state" -o "$out/cable-state.json"
curl -fsS -b "$jar" "http://127.0.0.1:$port/api/cathodic/state" -o "$out/cathodic-state.json"

echo "wrote $(ls -1 "$out"/*.json | wc -l) files to $out"
