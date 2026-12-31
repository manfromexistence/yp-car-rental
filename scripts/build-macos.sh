#!/usr/bin/env bash
set -euo pipefail

# Keep all generated artifacts in the Linux filesystem; never write to G:.
ROOT="${YP_MACOS_ROOT:-/root/yp-macos-build}"
SDK_DIR="${SDK_DIR:-/opt/macos-sdk14/MacOSX14.5.sdk}"
TARGET="aarch64-apple-darwin"
APP_NAME="YP Auto Rental"
APP_DIR="$ROOT/YP-Auto-Rental.app"
BINARY="$ROOT/src-tauri/target/$TARGET/release/yp-auto-rental"

# Ensure clang wrappers exist (created by the Phase 1 setup step).
if [ ! -x /tmp/clang-macos ]; then
  echo "Missing /tmp/clang-macos wrapper. Re-run the Phase 1 setup." >&2
  exit 1
fi

# 1. Frontend build (kept in WSL, not on G:).
export YP_NEXT_DIST="$ROOT/next-build"
if [ -d "/mnt/g/car-rental" ]; then
  cd /mnt/g/car-rental
  npm run build
else
  echo "Project directory not found at /mnt/g/car-rental" >&2
  exit 1
fi

# 2. Rust cross-compile for macOS ARM64.
export CC=/tmp/clang-macos
export CXX=/tmp/clang++-macos
export AR=/tmp/ar-macos
export CARGO_TARGET_AARCH64_APPLE_DARWIN_LINKER=/tmp/clang-macos
export RUSTFLAGS="-C link-arg=-target -C link-arg=aarch64-apple-darwin -C link-arg=-isysroot -C link-arg=$SDK_DIR -C link-arg=-F$SDK_DIR/System/Library/Frameworks -C link-arg=-fuse-ld=/usr/bin/ld64.lld-18 -C link-arg=-Wl,-platform_version,macos,11.0,14.5"

rm -rf "$ROOT/src-tauri"
mkdir -p "$ROOT/src-tauri"
cp -r /mnt/g/car-rental/src-tauri "$ROOT/src-tauri"
# Ensure a frontendDist stub exists for tauri-build.
mkdir -p "$ROOT/out"
echo "<!doctype html><title>YP Auto Rental</title>" > "$ROOT/out/index.html"

cd "$ROOT/src-tauri"
/root/.cargo/bin/cargo build --release --target "$TARGET"

# 3. Assemble the .app bundle.
rm -rf "$APP_DIR"
mkdir -p "$APP_DIR/Contents/MacOS" "$APP_DIR/Contents/Resources"
cp "$BINARY" "$APP_DIR/Contents/MacOS/yp-auto-rental"
chmod +x "$APP_DIR/Contents/MacOS/yp-auto-rental"

cat > "$APP_DIR/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>en</string>
  <key>CFBundleExecutable</key>
  <string>yp-auto-rental</string>
  <key>CFBundleIdentifier</key>
  <string>com.ypautorental.app</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>YP Auto Rental</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>1.0.0</string>
  <key>CFBundleVersion</key>
  <string>1.0.0</string>
  <key>LSMinimumSystemVersion</key>
  <string>11.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
</dict>
</plist>
PLIST

# 4. Ad-hoc sign (drop in a real certificate later with --p12-file / --pem-file).
/root/.cargo/bin/rcodesign sign "$APP_DIR"

echo "Built and ad-hoc signed macOS bundle:"
echo "$APP_DIR"
EOF
chmod +x /mnt/g/car-rental/scripts/build-macos.sh
echo "created"