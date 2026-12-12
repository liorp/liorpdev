#!/bin/sh
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/src"
sed 's/, uniffi::Record//' "$HOME/Web/apps/cuecard/core/src/settings.rs" >"$tmp/src/settings.rs"
cat >"$tmp/Cargo.toml" <<'TOML'
[package]
name = "scroll"
version = "1.0.0"
edition = "2024"

[lib]
crate-type = ["cdylib"]

[dependencies]
wasm-bindgen = "=0.2.130"
serde = { version = "1", features = ["derive"] }
serde_json = "1"

[profile.release]
lto = true
opt-level = "s"
strip = true
TOML
cat >"$tmp/src/lib.rs" <<'RS'
#[allow(dead_code)]
mod settings;
use settings::PrompterSettings;

#[unsafe(no_mangle)]
pub extern "C" fn points_per_second(speed: f64, height: f64) -> f64 {
    PrompterSettings { speed, ..Default::default() }.points_per_second(height)
}

#[unsafe(no_mangle)]
pub extern "C" fn scroll_step(offset: f64, dt: f64, rate: f64, end: f64) -> f64 {
    settings::scroll_step(offset, dt, rate, end).0
}
RS
wasm-pack build "$tmp" --target web --no-opt --no-pack
cp "$tmp/pkg/scroll_bg.wasm" scroll.wasm
bun scroll.check.mjs
