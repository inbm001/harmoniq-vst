#!/usr/bin/env bash
# Launch Chrome with isolated profile and remote debugging
TARGET_URL="${1:-http://localhost:8000}"
PORT="${2:-9222}"
PROFILE_DIR="/tmp/chrome_dev_debug_profile"

echo "🚀 Launching Isolated Chrome Remote Debugging on port ${PORT}..."
echo "🔗 Target URL: ${TARGET_URL}"
echo "📁 Profile Dir: ${PROFILE_DIR}"

/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
  --remote-debugging-port="${PORT}" \
  --user-data-dir="${PROFILE_DIR}" \
  --no-first-run \
  --no-default-browser-check \
  "${TARGET_URL}" > /dev/null 2>&1 &

echo "✅ Chrome launched successfully without interfering with existing tabs."
