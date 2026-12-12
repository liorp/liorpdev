#!/bin/sh
# Compile the exact core module without the mobile UniFFI API.
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp Cargo.toml lib.rs "$tmp"
sed -E 's/, uniffi::(Enum|Record)//g' "$HOME/Web/apps/heatcheck/core/src/tables.rs" > "$tmp/tables.rs"
wasm-pack build "$tmp" --no-opt --target web
cp "$tmp/pkg/wbgt.js" "$tmp/pkg/wbgt.d.ts" "$tmp/pkg/wbgt_bg.wasm" .
bunx biome check --write --unsafe wbgt.js wbgt.d.ts
