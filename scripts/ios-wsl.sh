#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
root=${YP_IOS_TOOLS:-/mnt/f/yp-ios}
export PATH="$root/swift-6.3-RELEASE-ubuntu24.04/usr/bin:$PATH"
ulimit -c 0
run=()
if grep -qi 'microsoft' /proc/sys/kernel/osrelease && ! grep -qi 'WSL2' /proc/sys/kernel/osrelease; then
  run=(taskset -c 0)
  export SWIFT_BACKTRACE=enable=no
fi
if command -v xtool >/dev/null; then
  cli=(xtool)
else
  lib="$root/squashfs-root/usr"
  test -x "$lib/bin/xtool" || { echo "Install xtool or set YP_IOS_TOOLS"; exit 1; }
  cli=(/lib64/ld-linux-x86-64.so.2 --library-path "$lib/lib" "$lib/bin/xtool")
fi
xt() { "${run[@]}" "${cli[@]}" "$@"; }
case "${1:-status}" in
  status)
    "${run[@]}" swift --version
    xt --version
    xt auth status
    xt sdk status
    ;;
  setup)
    archive=${2:?Provide the path to Xcode.xip}
    if [[ "$archive" == *:\\* || "$archive" == *:/* ]]; then archive=$(wslpath -u "$archive"); fi
    test -f "$archive" || { echo "Archive not found: $archive"; exit 1; }
    if [[ "$(xt sdk status)" == 'Not installed' ]]; then
      mkdir -p "$root/tmp"
      export TMPDIR="$root/tmp"
      xt sdk install "$archive" --slim
    fi
    if [[ "$(xt auth status)" == 'Logged out' ]]; then
      test -t 0 || { echo "Run setup in your own interactive terminal."; exit 1; }
      xt auth login
    fi
    ;;
  build)
    bash scripts/sync-ios-web.sh
    cd ios-xtool
    xt dev build --configuration release --sign --ipa
    find "$PWD" -name '*.ipa' -type f
    ;;
  *) echo "Usage: bash scripts/ios-wsl.sh status|setup <Xcode.xip>|build"; exit 2;;
esac
