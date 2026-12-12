// Run with bun src/apps/offcut/wasm/check.mjs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { apply, loadCore, number } from "../calc/measure.ts";
import { rat } from "../calc/rational.ts";

await loadCore(readFileSync(new URL("./offcut_calc_bg.wasm", import.meta.url)));
// core/tests/swift_parity.rs, arithmetic
for (const [op, a, b, expected] of [
	["+", rat(7, 16), rat(5, 8), rat(17, 16)],
	["−", rat(3, 4), rat(7, 8), rat(-1, 8)],
	["×", rat(2, 3), rat(9, 4), rat(3, 2)],
	["÷", rat(1, 2), rat(1, 16), rat(8)],
]) {
	assert.deepEqual(apply(op, number(a), number(b)), number(expected));
}
// Replay the shared keypad assertions from core/tests/entry_parity.rs.
await import("../calc/check.ts");
