// acreage/core/tests/fixtures.rs: one_acre_square and one_mile_section_is_640_acres.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { instance } = await WebAssembly.instantiate(
	readFileSync(new URL("./rectangle.wasm", import.meta.url)),
);
const { acres } = instance.exports;
const side = Math.sqrt(4046.8564224) / 0.3048;
assert.ok(Math.abs(acres(side, side) - 1) < 1e-6);
assert.ok(Math.abs(acres(5280, 5280) - 640) < 0.01);
assert.ok(Math.abs(acres(330, 132) - 1) < 1e-6);
