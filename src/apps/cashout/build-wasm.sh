#!/bin/sh
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/src"
cat > "$tmp/Cargo.toml" <<TOML
[package]
name = "shift"
version = "1.0.0"
edition = "2024"

[lib]
crate-type = ["cdylib"]

[dependencies]
cashout_core = { path = "$HOME/Web/apps/cashout/core", default-features = false }
wasm-bindgen = "=0.2.130"

[profile.release]
lto = true
opt-level = "s"
strip = true
TOML
cat > "$tmp/src/lib.rs" <<'RS'
use cashout_core::{day::Day, model::Shift};

#[unsafe(no_mangle)]
pub extern "C" fn total(hours: i64, wage: i64, cash: i64, card: i64, tip_out: i64) -> i64 {
    Shift {
        hours_hundredths: hours, hourly_wage_cents: wage,
        cash_tips_cents: cash, card_tips_cents: card, tip_out_cents: tip_out,
        id: String::new(), job_id: String::new(), note: String::new(),
        created_at_s: 0, sales_cents: None, day: Day { year: 1970, month: 1, day: 1 }
    }.total_cents()
}

#[unsafe(no_mangle)]
pub extern "C" fn per_hour(total: i64, hours: i64) -> i64 {
    cashout_core::model::per_hour(total, hours).unwrap_or_default()
}
RS
wasm-pack build "$tmp" --target web --no-opt --no-pack
cp "$tmp/pkg/shift_bg.wasm" shift.wasm
bun shift.check.mjs
