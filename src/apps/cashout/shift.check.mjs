// cashout/core/src/model.rs, shift_totals_with_tip_out and negative net tips.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { instance } = await WebAssembly.instantiate(
	readFileSync(new URL("./shift.wasm", import.meta.url)),
);
const { total, per_hour } = instance.exports;
assert.equal(total(650n, 213n, 8400n, 16237n, 2460n), 23562n);
assert.equal(per_hour(23562n, 650n), 3625n);
assert.equal(total(400n, 1000n, 500n, 0n, 1500n), 3000n);
assert.equal(total(0n, 1500n, 4000n, 0n, 0n), 4000n);
