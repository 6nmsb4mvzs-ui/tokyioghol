#!/bin/bash
# One-line installer:
#   curl -fsSL https://raw.githubusercontent.com/6nmsb4mvzs-ui/tokyioghol/main/macos/install.sh | bash
# Puts "Tokyo Nights.app" into ~/Applications (no Gatekeeper prompt, since curl
# downloads are not quarantined) and starts it.
set -e
REPO="6nmsb4mvzs-ui/tokyioghol"
DEST="$HOME/Applications"
TMP=$(mktemp -d "${TMPDIR:-/tmp}/tokyonights.XXXXXX")
echo "Downloading Tokyo Nights…"
curl -fL --progress-bar "https://codeload.github.com/$REPO/zip/refs/heads/main" -o "$TMP/game.zip"
ditto -x -k "$TMP/game.zip" "$TMP/x"
SRC=$(find "$TMP/x" -mindepth 1 -maxdepth 1 -type d | head -n 1)
mkdir -p "$DEST"
rm -rf "$DEST/Tokyo Nights.app"
ditto "$SRC/Tokyo Nights.app" "$DEST/Tokyo Nights.app"
chmod +x "$DEST/Tokyo Nights.app/Contents/MacOS/TokyoNights"
xattr -dr com.apple.quarantine "$DEST/Tokyo Nights.app" 2>/dev/null || true
# seed the game files so the first start doesn't download twice
SUPPORT="$HOME/Library/Application Support/Tokyo Nights"
mkdir -p "$SUPPORT"
rm -rf "$SUPPORT/current"
mkdir -p "$SUPPORT/current"
ditto "$SRC/game" "$SUPPORT/current/game"
ditto "$SRC/macos" "$SUPPORT/current/macos"
cp "$SRC/version.json" "$SUPPORT/current/version.json"
rm -rf "$TMP"
echo "Installed to $DEST/Tokyo Nights.app"
open "$DEST/Tokyo Nights.app"
