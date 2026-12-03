#!/bin/bash
# Fallback launcher: double-click in Finder if the app is blocked by Gatekeeper.
ROOT="$(cd "$(dirname "$0")" && pwd)"
/bin/bash "$ROOT/macos/launcher.sh" "$ROOT" &
sleep 1
osascript -e 'tell application "Terminal" to close (every window whose name contains "Play Tokyo Nights")' >/dev/null 2>&1 &
exit 0
