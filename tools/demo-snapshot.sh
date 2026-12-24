#!/usr/bin/env bash
# Capture the API state that the GitHub Pages demo ships. The real engine runs
# against the seed data, so the numbers on the public site come from the same
# code path as a local install.
#
# The snapshot lands in frontend/.demo; only a build with VITE_DEMO=1 embeds it
# (see the demo-data plugin in frontend/vite.config.ts).
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
out=${1:-"$root/frontend/.demo"}
port=${DEMO_PORT:-8099}
password=${DEMO_PASSWORD:-demo-snapshot-password}
user=${DEMO_USER:-demo}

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

# Loopback only: the engine has no rate limiting and this password is public.
# The Cap variables are cleared so an ambient CAPTCHA config cannot reject the
# script's login.
env -u CAP_API_ENDPOINT -u CAP_UPSTREAM -u CAP_SITE_KEY -u CAP_SECRET \
  PORT=$port BIND_ADDR=127.0.0.1 DATA_DIR="$work/data" STATIC_DIR="$work/static" \
  AUTH_USERNAME=$user AUTH_PASSWORD=$password \
  "$root/backend/target/release/electricacl" &
server_pid=$!

for _ in $(seq 1 100); do
  curl -fsS "http://127.0.0.1:$port/api/health" >/dev/null 2>&1 && break
  sleep 0.2
done

body=$(python3 -c 'import json,sys; print(json.dumps({"username": sys.argv[1], "password": sys.argv[2], "cap_token": None}))' "$user" "$password")

jar="$work/cookies"
curl -fsS -c "$jar" -H 'Content-Type: application/json' -d "$body" \
  "http://127.0.0.1:$port/api/auth/login" >/dev/null

curl -fsS -b "$jar" "http://127.0.0.1:$port/api/state" -o "$out/state.json"
curl -fsS -b "$jar" "http://127.0.0.1:$port/api/cable/state" -o "$out/cable-state.json"
curl -fsS -b "$jar" "http://127.0.0.1:$port/api/cathodic/state" -o "$out/cathodic-state.json"

echo "wrote $(ls -1 "$out"/*.json | wc -l) files to $out"
