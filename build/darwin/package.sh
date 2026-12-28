#!/usr/bin/env bash
# Arma "Cartones de bingo.app" universal (Intel y Apple Silicon). Solo en macOS.
set -euo pipefail

app="bin/Cartones de bingo.app"
export CGO_ENABLED=1 MACOSX_DEPLOYMENT_TARGET=12.0
export CGO_CFLAGS="-mmacosx-version-min=12.0" CGO_LDFLAGS="-mmacosx-version-min=12.0"

for arch in amd64 arm64; do
  GOARCH=$arch go build -tags production -trimpath -ldflags="-s -w" -o "bin/bingo-$arch" .
done

rm -rf "$app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources" bin/icon.iconset
lipo -create -output "$app/Contents/MacOS/bingo-cartones" bin/bingo-amd64 bin/bingo-arm64
cp build/darwin/Info.plist "$app/Contents/"

for size in 16 32 128 256 512; do
  sips -z $size $size public/logo.png --out "bin/icon.iconset/icon_${size}x${size}.png" >/dev/null
  double=$((size * 2))
  sips -z $double $double public/logo.png --out "bin/icon.iconset/icon_${size}x${size}@2x.png" >/dev/null
done
iconutil -c icns bin/icon.iconset -o "$app/Contents/Resources/icon.icns"

# Firma local (ad hoc): sin ella no abre en Apple Silicon. No evita el aviso de Gatekeeper.
codesign --force --deep --sign - "$app"
codesign --verify --deep --strict "$app"
lipo -info "$app/Contents/MacOS/bingo-cartones"
ditto -c -k --keepParent "$app" bin/bingo-cartones-macos.zip
