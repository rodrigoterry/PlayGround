#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
: "${CAPTURE_URL:?CAPTURE_URL must be the exact public preview URL}"
: "${CAPTURE_DIR:?CAPTURE_DIR must be set}"
: "${RUNTIME_DIR:?RUNTIME_DIR must be set}"

run() { /usr/bin/time -p "$@"; }
case "$CAPTURE_URL" in http://*|https://*) ;; *) echo "CAPTURE_URL must be an absolute HTTP(S) URL" >&2; exit 1 ;; esac
case "$CAPTURE_DIR" in "$PROJECT_DIR"|"$PROJECT_DIR"/*) echo "CAPTURE_DIR must remain outside project source" >&2; exit 1 ;; esac
run mkdir -p "$CAPTURE_DIR"
# The runtime capture worker opens the exact URL, waits for page/font rendering,
# captures desktop and mobile PNGs, and closes the Chromium instance it starts.
run env CAPTURE_URL="$CAPTURE_URL" CAPTURE_DIR="$CAPTURE_DIR" node "$RUNTIME_DIR/scripts/default-capture.mjs"
