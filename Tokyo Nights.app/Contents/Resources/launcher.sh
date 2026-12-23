#!/bin/bash
# launcher-rev: 3
# Tokyo Nights launcher for macOS.
#
# 1. Keeps a copy of the game in ~/Library/Application Support/Tokyo Nights/current
# 2. Checks GitHub (main branch) for a newer build and installs it before starting
# 3. Opens the game in its own native window (TokyoNightsPlayer.app, built on the WebKit
#    that ships with macOS). If that ever fails to start, it falls back to a chromeless
#    Chrome / Edge / Brave window, or Safari.
#
# Works with the stock macOS bash 3.2 and needs nothing but curl and ditto,
# which ship with every Mac.

REPO="6nmsb4mvzs-ui/tokyioghol"
BRANCH="main"
APP_NAME="Tokyo Nights"
SUPPORT="$HOME/Library/Application Support/Tokyo Nights"
GAME="$SUPPORT/current"
LOG="$SUPPORT/launcher.log"
BUNDLE_ROOT="$1"   # folder holding the .app (a checkout of the repo), may be empty or read-only
MODE="$2"          # "app" when started by Tokyo Nights.app itself
LAUNCHER_REV=3
WORK=""          # scratch folder this launcher made (and only that one gets deleted)
drop_work() { case "$WORK" in */tokyonights.*) rm -rf "$WORK" ;; esac; WORK=""; }

mkdir -p "$SUPPORT"
if [ -f "$LOG" ] && [ "$(wc -c < "$LOG")" -gt 300000 ]; then mv -f "$LOG" "$LOG.1"; fi
exec >>"$LOG" 2>&1
echo "=== $(date '+%Y-%m-%d %H:%M:%S') launcher start (bundle: ${BUNDLE_ROOT:-none})"

notify() {
  /usr/bin/osascript -e "display notification \"$1\" with title \"$APP_NAME\"" >/dev/null 2>&1 &
}
alert() {
  /usr/bin/osascript -e "display alert \"$APP_NAME\" message \"$1\" as critical" >/dev/null 2>&1
}

# read "build": N from a version.json file (prints 0 if missing)
build_of() {
  if [ -f "$1" ]; then
    sed -n 's/.*"build"[[:space:]]*:[[:space:]]*\([0-9][0-9]*\).*/\1/p' "$1" | head -n 1
  else
    echo 0
  fi
}
version_of() {
  sed -n 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$1" 2>/dev/null | head -n 1
}

# copy a game tree (repo layout) into place atomically
install_tree() {
  src="$1"
  if [ ! -f "$src/game/index.html" ] || [ ! -f "$src/game/game.js" ]; then
    echo "install_tree: $src does not look like the game"; return 1
  fi
  rm -rf "$GAME.new" "$GAME.old"
  mkdir -p "$GAME.new"
  /usr/bin/ditto "$src/game" "$GAME.new/game" || return 1
  [ -d "$src/macos" ] && /usr/bin/ditto "$src/macos" "$GAME.new/macos"
  cp -f "$src/version.json" "$GAME.new/version.json" 2>/dev/null
  [ -d "$GAME" ] && mv "$GAME" "$GAME.old"
  mv "$GAME.new" "$GAME" || { [ -d "$GAME.old" ] && mv "$GAME.old" "$GAME"; return 1; }
  rm -rf "$GAME.old"
  /usr/bin/xattr -dr com.apple.quarantine "$GAME" 2>/dev/null
  chmod +x "$GAME/macos/"*.sh 2>/dev/null
  return 0
}

rev_of() { sed -n 's/^# launcher-rev:[[:space:]]*\([0-9][0-9]*\).*/\1/p' "$1" 2>/dev/null | head -n 1; }
# an update just brought a newer launcher: hand over to it
handover() {
  NEW="$GAME/macos/launcher.sh"
  NEW_REV=$(rev_of "$NEW"); NEW_REV=${NEW_REV:-0}
  if [ "$NEW_REV" -gt "$LAUNCHER_REV" ]; then
    echo "handing over to launcher rev $NEW_REV"
    cleanup; drop_work
    exec /bin/bash "$NEW" "$BUNDLE_ROOT" "$MODE"
  fi
}

# only one launcher at a time
LOCK="$SUPPORT/.lock"
if ! mkdir "$LOCK" 2>/dev/null; then
  # stale lock (older than 3 minutes)?
  if [ -n "$(find "$LOCK" -maxdepth 0 -mmin +3 2>/dev/null)" ]; then rm -rf "$LOCK"; mkdir "$LOCK" 2>/dev/null; else NOLOCK=1; fi
fi
cleanup() { [ -z "$NOLOCK" ] && rm -rf "$LOCK"; }
trap cleanup EXIT

if [ -z "$NOLOCK" ]; then
  LOCAL_BUILD=$(build_of "$GAME/version.json"); LOCAL_BUILD=${LOCAL_BUILD:-0}
  [ -f "$GAME/game/index.html" ] || LOCAL_BUILD=0

  # a newer copy next to the app (e.g. after `git pull`) wins
  if [ -n "$BUNDLE_ROOT" ] && [ -f "$BUNDLE_ROOT/version.json" ]; then
    BUNDLE_BUILD=$(build_of "$BUNDLE_ROOT/version.json"); BUNDLE_BUILD=${BUNDLE_BUILD:-0}
    if [ "$BUNDLE_BUILD" -gt "$LOCAL_BUILD" ]; then
      echo "installing bundled build $BUNDLE_BUILD (had $LOCAL_BUILD)"
      install_tree "$BUNDLE_ROOT" && LOCAL_BUILD=$BUNDLE_BUILD && handover
    fi
  fi

  # ask GitHub for the latest build
  WORK=$(mktemp -d "${TMPDIR:-/tmp}/tokyonights.XXXXXX") || WORK=""
  REMOTE_JSON="$WORK/version.json"
  if [ -n "$WORK" ] && /usr/bin/curl -fsSL --connect-timeout 6 --max-time 15 \
      "https://raw.githubusercontent.com/$REPO/$BRANCH/version.json?nocache=$(date +%s)" -o "$REMOTE_JSON"; then
    REMOTE_BUILD=$(build_of "$REMOTE_JSON"); REMOTE_BUILD=${REMOTE_BUILD:-0}
    REMOTE_VERSION=$(version_of "$REMOTE_JSON")
    echo "local build $LOCAL_BUILD, remote build $REMOTE_BUILD ($REMOTE_VERSION)"
    if [ "$REMOTE_BUILD" -gt "$LOCAL_BUILD" ]; then
      if [ "$LOCAL_BUILD" -eq 0 ]; then notify "Downloading the city (first start)…"; else notify "Installing update v$REMOTE_VERSION…"; fi
      ZIP="$WORK/game.zip"
      if /usr/bin/curl -fL --connect-timeout 10 --max-time 600 --retry 2 \
          "https://codeload.github.com/$REPO/zip/refs/heads/$BRANCH" -o "$ZIP" \
         && /usr/bin/ditto -x -k "$ZIP" "$WORK/x"; then
        SRC=$(find "$WORK/x" -mindepth 1 -maxdepth 1 -type d | head -n 1)
        if install_tree "$SRC"; then
          echo "updated to build $REMOTE_BUILD"
          [ "$LOCAL_BUILD" -gt 0 ] && notify "Updated to v$REMOTE_VERSION"
          # refresh the launcher app itself if it lives somewhere writable
          if [ -d "$SRC/Tokyo Nights.app" ] && [ -n "$BUNDLE_ROOT" ] && [ -w "$BUNDLE_ROOT/Tokyo Nights.app/Contents" ] && [ ! -d "$BUNDLE_ROOT/.git" ]; then
            /usr/bin/ditto "$SRC/Tokyo Nights.app/Contents/Resources" "$BUNDLE_ROOT/Tokyo Nights.app/Contents/Resources" 2>/dev/null
          fi
          handover
        else
          notify "Update failed, starting the installed version"
        fi
      else
        echo "download failed"
        notify "Could not download the update, starting the installed version"
      fi
    fi
  else
    echo "could not reach GitHub (offline?)"
  fi
  drop_work
fi

if [ ! -f "$GAME/game/index.html" ]; then
  alert "The game could not be downloaded. Please check your internet connection and open Tokyo Nights again."
  exit 1
fi

# ---------------------------------------------------------------- the player's own shop signs
# Images in "~/Tokyo Nights Signs" (named after a shop or the make of a car) go to the game as one small script.
# They are read here and written only next to the installed game, never sent anywhere.
own_signs() {
  DIR="$HOME/Tokyo Nights Signs"; OUT="$GAME/game/ownsigns.js"
  rm -f "$OUT"
  [ -d "$DIR" ] || { echo "window.TOKYO_OWN_SIGNS = [];" > "$OUT"; return 0; }
  N=0
  {
    echo "window.TOKYO_OWN_SIGNS = ["
    for f in "$DIR"/*; do
      [ -f "$f" ] || continue
      case "$f" in
        *.png|*.PNG) T=image/png ;; *.jpg|*.JPG|*.jpeg|*.JPEG) T=image/jpeg ;;
        *.webp|*.WEBP) T=image/webp ;; *.svg|*.SVG) T=image/svg+xml ;; *) continue ;;
      esac
      [ "$(wc -c < "$f")" -le 4000000 ] || { echo "sign too large, skipped: $f" >&2; continue; }
      NAME=$(basename "$f"); NAME=$(printf '%s' "${NAME%.*}" | tr -d '\000-\037' | sed 's/\\/\\\\/g; s/"/\\"/g')
      printf '{ "name": "%s", "src": "data:%s;base64,' "$NAME" "$T"
      base64 < "$f" | tr -d '\n'
      printf '" },\n'
      N=$((N + 1)); [ "$N" -ge 64 ] && break
    done
    echo "];"
  } > "$OUT"
  echo "own shop signs: $N"
}
own_signs

# ---------------------------------------------------------------- open the game
INDEX="$GAME/game/index.html"
BUILD_NOW=$(build_of "$GAME/version.json")

# the native window
PLAYER_APP="$GAME/macos/TokyoNightsPlayer.app"
PLAYER="$PLAYER_APP/Contents/MacOS/TokyoNightsPlayer"
MARK="$SUPPORT/.player-starting"     # removed by the player once the game page has loaded
BROKEN="$SUPPORT/.player-broken"     # build whose player failed to start: use a browser for it
USE_PLAYER=1
if [ -f "$MARK" ]; then
  echo "the native window did not get as far as the game last time: using a browser for build $(cat "$MARK")"
  cp -f "$MARK" "$BROKEN"; rm -f "$MARK"
fi
[ -f "$BROKEN" ] && [ "$(cat "$BROKEN")" = "$BUILD_NOW" ] && USE_PLAYER=0
[ -f "$SUPPORT/use-browser" ] && { echo "use-browser is set"; USE_PLAYER=0; }
[ -x "$PLAYER" ] || { echo "no native player in this build"; USE_PLAYER=0; }
if [ "$USE_PLAYER" = 1 ]; then
  /usr/bin/xattr -dr com.apple.quarantine "$PLAYER_APP" 2>/dev/null
  echo "$BUILD_NOW" > "$MARK"
  cleanup; trap - EXIT
  if [ "$MODE" = "app" ] || [ "${__CFBundleIdentifier:-}" = "io.github.tokyonights.launcher" ]; then
    # become the app process, so the Dock shows a single Tokyo Nights icon
    echo "opening the native window"
    exec "$PLAYER" "$INDEX"
  fi
  echo "opening the native window (detached)"
  /usr/bin/open -n -a "$PLAYER_APP" --args "$INDEX" && exit 0
  rm -f "$MARK"
fi

# fallback: a chromeless browser window
# percent-encode the characters that can appear in a home folder path
URLPATH=$(printf '%s' "$INDEX" | sed -e 's/%/%25/g' -e 's/ /%20/g' -e 's/#/%23/g' -e 's/?/%3F/g')
URL="file://$URLPATH"

find_app() {
  for name in "$@"; do
    for dir in "/Applications" "$HOME/Applications"; do
      if [ -d "$dir/$name.app" ]; then echo "$dir/$name.app"; return 0; fi
    done
  done
  return 1
}

BROWSER=$(find_app "Google Chrome" "Microsoft Edge" "Brave Browser" "Chromium" "Vivaldi" "Google Chrome Canary")
if [ -n "$BROWSER" ]; then
  echo "opening in $BROWSER"
  /usr/bin/open -na "$BROWSER" --args \
    --app="$URL" \
    --user-data-dir="$SUPPORT/window" \
    --window-size=1600,900 \
    --no-first-run --no-default-browser-check \
    --disable-features=Translate,MediaRouter \
    --autoplay-policy=no-user-gesture-required \
    --ignore-gpu-blocklist
else
  echo "opening in Safari"
  /usr/bin/open -a Safari "$URL"
fi
exit 0
