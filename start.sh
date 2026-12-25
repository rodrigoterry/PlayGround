#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
BUILD_DIR="$PROJECT_DIR/dist"
PORT="${PORT:-3000}"
: "${OPENCODE_WEB_DIR:?OPENCODE_WEB_DIR must be set by the worker}"

run() { /usr/bin/time -p "$@"; }
cd "$PROJECT_DIR"

run test -f "$PROJECT_DIR/public/index.html"
run test -f "$PROJECT_DIR/public/game.js"
# This is a dependency-free static project; copying public/ is its production build.
run rm -rf "$BUILD_DIR"
run mkdir -p "$BUILD_DIR" "$OPENCODE_WEB_DIR"
run cp -a "$PROJECT_DIR/public/." "$BUILD_DIR/"
run node -e 'const fs=require("node:fs"); const path=require("node:path"); const project=path.resolve(process.argv[1]); const directory=path.resolve(process.argv[2]); fs.writeFileSync(path.join(process.env.OPENCODE_WEB_DIR,"deployment-output.json"),JSON.stringify({project,directory}));' "$PROJECT_DIR" "$BUILD_DIR"
echo "Serving static build at http://0.0.0.0:$PORT/ from $BUILD_DIR"
run python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$BUILD_DIR"
