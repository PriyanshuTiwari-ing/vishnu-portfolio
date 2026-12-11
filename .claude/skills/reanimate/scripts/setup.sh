#!/usr/bin/env bash
# Installs the script dependencies once (bun) and checks that Chromium and ffmpeg are usable.
# Safe to re-run; it is a no-op when everything is already in place.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$HERE"
if ! command -v bun >/dev/null; then echo "bun is required (https://bun.sh)"; exit 1; fi
if [ ! -d node_modules/playwright ] || [ ! -x node_modules/ffmpeg-static/ffmpeg ]; then
  bun install --silent
fi
# --- local patch (not upstream): sandboxes whose network blocks cdn.playwright.dev ---
# Playwright looks for browsers/<name>-<revision> in its registry dir. When the pinned revision
# cannot be downloaded, alias it to the newest pre-installed one (e.g. /opt/pw-browsers in
# Claude Code cloud containers). Video recording needs an ffmpeg that understands libvpx-vp9
# options such as -tile-columns, so Playwright's ffmpeg is pointed at ffmpeg-static instead.
REG="${PLAYWRIGHT_BROWSERS_PATH:-$HOME/.cache/ms-playwright}"
rev() { bun -e "const b=require('./node_modules/playwright-core/browsers.json').browsers.find(x=>x.name==='$1'); console.log(b.revision)"; }
alias_latest() { # $1 = dir prefix (chromium, chromium_headless_shell), $2 = wanted revision
  local want="$REG/$1-$2"; [ -e "$want" ] && return 0
  local have; have=$(ls -d "$REG/$1"-[0-9]* 2>/dev/null | grep -E "/$1-[0-9]+$" | sort -t- -k2 -n | tail -1 || true)
  [ -n "$have" ] || return 1
  ln -sfn "$(basename "$have")" "$want" && echo "aliased $want -> $(basename "$have")"
}
chromium_ok() { bun -e 'const {chromium}=await import("playwright"); const b=await chromium.launch(); await b.close(); console.log("chromium ok")' 2>/dev/null; }
if ! chromium_ok; then
  echo "Chromium missing for this Playwright version, installing it..."
  if ! bunx playwright install chromium; then
    echo "download failed, falling back to a pre-installed Chromium in $REG"
    alias_latest chromium "$(rev chromium)" && alias_latest chromium_headless_shell "$(rev chromium-headless-shell)" || true
    chromium_ok || { echo "BLOCKER: no usable Chromium for Playwright (allow cdn.playwright.dev or preinstall Chromium)"; exit 1; }
  fi
fi
FFDIR="$REG/ffmpeg-$(rev ffmpeg)"
if [ ! -x "$FFDIR/ffmpeg-linux" ] && [ ! -x "$FFDIR/ffmpeg-mac" ] && [ "$(uname)" = Linux ]; then
  if ! bunx playwright install ffmpeg >/dev/null 2>&1; then
    rm -f "$FFDIR"; mkdir -p "$FFDIR"
    ln -sfn "$HERE/node_modules/ffmpeg-static/ffmpeg" "$FFDIR/ffmpeg-linux"
    touch "$FFDIR/INSTALLATION_COMPLETE" "$FFDIR/DEPENDENCIES_VALIDATED"
    echo "Playwright ffmpeg -> ffmpeg-static ($FFDIR)"
  fi
fi
# --- end local patch ---
node_modules/ffmpeg-static/ffmpeg -hide_banner -version | head -1
echo "ready: $HERE"
