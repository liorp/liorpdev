#!/bin/sh
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/src"
# Compile the unit conversions alone. Drop the mobile serialization derives.
sed -e '/^use serde/d' -e '/^#\[serde/d' -e 's/, Serialize, Deserialize, uniffi::Enum//' \
  "$HOME/Web/apps/acreage/core/src/units.rs" > "$tmp/src/units.rs"
cat > "$tmp/Cargo.toml" <<'TOML'
[package]
name = "rectangle"
version = "1.0.0"
edition = "2024"

[lib]
crate-type = ["cdylib"]

[dependencies]
wasm-bindgen = "=0.2.130"

[profile.release]
lto = true
opt-level = "s"
strip = true
TOML
cat > "$tmp/src/lib.rs" <<'RS'
#[allow(dead_code)]
mod units;
use units::AreaUnit;

#[unsafe(no_mangle)]
pub extern "C" fn acres(length_ft: f64, width_ft: f64) -> f64 {
    AreaUnit::Acres.value(length_ft * width_ft * AreaUnit::SquareFeet.square_metres())
}
RS
wasm-pack build "$tmp" --target web --no-opt --no-pack
cp "$tmp/pkg/rectangle_bg.wasm" rectangle.wasm
bun rectangle.check.mjs
