// cuecard/core/tests/settings.rs: speed_is_lines_per_second_times_ten and scrolling_stops_at_the_end.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { instance } = await WebAssembly.instantiate(
	readFileSync(new URL("./scroll.wasm", import.meta.url)),
);
const { points_per_second, scroll_step } = instance.exports;
assert.equal(points_per_second(10, 50), 50);
assert.equal(points_per_second(5, 50), 25);
assert.equal(scroll_step(0, 2, 25, 100), 50);
assert.equal(scroll_step(90, 2, 25, 100), 100);
assert.equal(scroll_step(10, -1, 25, 100), 10);
