#!/bin/bash
# Builds macos/TokyoNightsPlayer.app: the native window the launcher opens the game in.
# Cross-compiles a universal (Apple silicon + Intel) binary with clang and ld64.lld; no Mac
# or SDK needed. The linker ad-hoc signs each slice, which Apple silicon requires.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/macos/player"
APP="$ROOT/macos/TokyoNightsPlayer.app"
LLVM="${LLVM:-$(ls -d /usr/lib/llvm-*/bin 2>/dev/null | sort -V | tail -n 1)}"
CLANG="${CLANG:-clang}"
LD="$LLVM/ld64.lld"; LIPO="$LLVM/llvm-lipo"
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
build() { # arch min-version
  "$CLANG" -target "$1-apple-macos$2" -O2 -Wall -Wextra -Werror -fno-stack-protector -fno-builtin -ffreestanding \
    -nostdinc -fno-common -c "$SRC/main.c" -o "$TMP/$1.o"
  mkdir -p "$TMP/$1"
  "$LD" -arch "$1" -platform_version macos "$2" "$2" -o "$TMP/$1/TokyoNightsPlayer" "$TMP/$1.o" \
    "$SRC/stubs/libSystem.tbd" "$SRC/stubs/libobjc.tbd" -dead_strip -adhoc_codesign
}
build arm64 11.0
build x86_64 10.15
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
"$LIPO" -create "$TMP/arm64/TokyoNightsPlayer" "$TMP/x86_64/TokyoNightsPlayer" -output "$APP/Contents/MacOS/TokyoNightsPlayer"
chmod 755 "$APP/Contents/MacOS/TokyoNightsPlayer"
cp "$SRC/Info.plist" "$APP/Contents/Info.plist"
cp "$ROOT/Tokyo Nights.app/Contents/Resources/AppIcon.icns" "$APP/Contents/Resources/AppIcon.icns"
printf 'APPL????' > "$APP/Contents/PkgInfo"
"$LIPO" -info "$APP/Contents/MacOS/TokyoNightsPlayer"
