#!/bin/sh
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp Cargo.toml lib.rs "$tmp"
# Compile the arithmetic modules without mobile UniFFI bindings.
for file in measure rational; do
  sed -E 's/, uniffi::(Enum|Record|Error)//g' "$HOME/Web/apps/offcut/core/src/$file.rs" > "$tmp/$file.rs"
done
wasm-pack build "$tmp" --no-opt --target web
cp "$tmp/pkg/offcut_calc.js" "$tmp/pkg/offcut_calc.d.ts" "$tmp/pkg/offcut_calc_bg.wasm" .
bunx biome check --write --unsafe offcut_calc.js offcut_calc.d.ts
