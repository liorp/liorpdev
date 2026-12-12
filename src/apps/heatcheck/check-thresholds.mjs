#!/usr/bin/env node
// Checks that this page classifies a WBGT reading exactly as the HeatCheck app does.
//
//   node src/apps/heatcheck/check-thresholds.mjs                                      # tables.ts only
//   node src/apps/heatcheck/check-thresholds.mjs --url http://localhost:5305/heatcheck/   # and the rendered page
//
// 1. Replays every assertion in the app's Tests/GuidelineTableTests.swift against tables.ts.
// 2. Checks that every band, range, name, guidance sentence, source line and colour in tables.ts
//    is in the app's Swift source, character for character.
// 3. With --url: sets the page's slider to every unit-test value and every band edge on the
//    70 to 95 °F scale, for all five tables, and reads the category, reading, guidance and ground
//    colour back from the page.
//
// The app's source is read from ~/Web/apps/heatcheck (set HEATCHECK_APP to change it). Read only.
// The Swift files are taken from the working tree when they are there, and otherwise from the
// iOS 1.0.0 commit in that repo's history with `git show` (set HEATCHECK_REF to change it). When
// the repo has the shared Rust core, its copy of the tests and tables is checked as well.
// Needs Node 22.18 or later (it imports tables.ts directly) and, for --url, Google Chrome.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { classify as classifyCore, initSync } from "./wasm/wbgt.js";
import { wbgt } from "./wbgt.ts";

const {
	tables,
	tableById,
	classify,
	formatTemp,
	severityFill,
	severityInk,
	scaleMin,
	scaleMax,
} = await import("./tables.ts");

const appDir =
	process.env.HEATCHECK_APP ?? join(homedir(), "Web/apps/heatcheck");
/** "HeatCheck 1.0.0 (3)": the last commit with the Swift tables and their tests at the repo root. */
const appRef = process.env.HEATCHECK_REF ?? "640cb64";
function read(path) {
	for (const candidate of [path, join("ios", path)])
		if (existsSync(join(appDir, candidate))) {
			console.log(`reading ${candidate} from the working tree`);
			return readFileSync(join(appDir, candidate), "utf8");
		}
	console.log(`reading ${path} from commit ${appRef}`);
	return execFileSync("git", ["-C", appDir, "show", `${appRef}:${path}`], {
		encoding: "utf8",
	});
}
const testSource = read("Tests/GuidelineTableTests.swift");
const tableSource = read("App/Sources/Domain/GuidelineTable.swift");
const themeSource = read("App/Sources/UI/Theme.swift");
const rustTestsPath = join(appDir, "core/tests/swift_parity.rs");
const rustTablesPath = join(appDir, "core/src/tables.rs");

let failures = 0;
let passes = 0;
const check = (ok, label) => {
	if (ok) passes++;
	else {
		failures++;
		console.log(`FAIL ${label}`);
	}
};

initSync({
	module: readFileSync(new URL("./wasm/wbgt_bg.wasm", import.meta.url)),
});
check(wbgt("80", "100", "90") === 85, "Direct sun");
check(wbgt("80", "100") === 86, "Without sun");
check(wbgt("82.1", "82.3", "82.2") === 82.2, "Half-tenth rounds up");
check(
	wbgt("", "100") === null && wbgt("80", "100", "") === null,
	"Missing sensors",
);
check(wbgt("80", "1e2") === null, "Malformed sensor");

// 1. The app's unit tests

/** Every `name(table, value) == "Category"` assertion in the Swift tests. */
function unitTestCases() {
	const cases = [];
	let bound = null;
	for (const line of testSource.split("\n")) {
		const binding = /let t = GuidelineTableID\.(\w+)/.exec(line);
		if (binding) bound = binding[1];
		const assertion =
			/XCTAssertEqual\(name\((\.?\w+), ([\d.]+)\), "([^"]+)"\)/.exec(line);
		if (!assertion) continue;
		const [, ref, value, expected] = assertion;
		const ids =
			ref === "t"
				? [bound]
				: ref === "id"
					? ["acsmFit", "acsmHighRisk"]
					: [ref.slice(1)];
		for (const id of ids)
			cases.push({ id, value: Number(value), expected, text: value });
	}
	return cases;
}

const cases = unitTestCases();
// The Swift file has 44 name() assertions, 12 of them inside the loop over both ACSM tables.
check(
	cases.length === 56,
	`expected 56 unit-test cases, parsed ${cases.length}`,
);
for (const c of cases)
	check(
		classify(tableById(c.id), c.value).name === c.expected,
		`${c.id} ${c.text} °F: app test expects "${c.expected}", tables.ts gives "${classify(tableById(c.id), c.value).name}"`,
	);

// testKSIGuidanceMatchesSourceText, testACSMBands (guidance lines), testFormatting
const ksi3 = tableById("ksiCategory3");
check(
	ksi3.bands[2].guidance.startsWith("Maximum practice time is 2 h."),
	"KSI orange guidance prefix",
);
check(
	ksi3.bands[3].guidance.startsWith("Maximum practice time is 1 h."),
	"KSI red guidance prefix",
);
check(
	ksi3.bands[4].guidance ===
		"No outdoor workouts. Delay practice until a cooler WBGT is reached.",
	"KSI black guidance",
);
check(
	classify(tableById("acsmHighRisk"), 87).guidance ===
		"Cancel or stop practice and competition.",
	"ACSM high-risk guidance at 87",
);
check(
	classify(tableById("acsmFit"), 87).guidance.startsWith(
		"Limit intense exercise",
	),
	"ACSM fit guidance at 87",
);
for (const [, value, expected] of testSource.matchAll(
	/XCTAssertEqual\(Format\.temp\(([\d.]+)\), "([^"]+)"\)/g,
))
	check(
		formatTemp(Number(value)) === expected,
		`Format.temp(${value}) should be "${expected}", got "${formatTemp(Number(value))}"`,
	);

// testEveryTableIsOrderedAndCited
for (const t of tables) {
	const mins = t.bands.slice(1).map((b) => b.minF);
	check(t.bands[0].minF === null, `${t.id}: first band has no lower bound`);
	check(
		mins.every((m, i) => m !== null && (i === 0 || m > mins[i - 1])),
		`${t.id}: lower bounds rise`,
	);
	check(t.source.url.startsWith("https://"), `${t.id}: source url`);
	check(
		t.bands.every((b) => b.guidance.length > 0),
		`${t.id}: guidance present`,
	);
}

// 2. Every string and number in tables.ts is in the app's source

const swift = tableSource
	.replaceAll("\\u{201C}", "“")
	.replaceAll("\\u{201D}", "”");
const inSwift = (text) => swift.includes(`"${text}"`);
for (const t of tables) {
	for (const b of t.bands) {
		check(
			inSwift(b.guidance),
			`${t.id}: guidance not in the app: ${b.guidance}`,
		);
		check(
			inSwift(b.printedRange),
			`${t.id}: printed range not in the app: ${b.printedRange}`,
		);
		check(inSwift(b.name), `${t.id}: name not in the app: ${b.name}`);
		if (b.minF !== null)
			check(
				new RegExp(
					`\\(${b.minF.toFixed(1)}, |[ (]${b.minF.toFixed(1)}[,)]`,
				).test(swift),
				`${t.id}: lower bound not in the app: ${b.minF}`,
			);
	}
	for (const text of [
		t.source.title,
		t.source.publisher,
		t.source.url,
		t.source.boundaryNote,
	])
		check(inSwift(text), `${t.id}: source text not in the app: ${text}`);
	if (t.id.startsWith("acsm")) {
		check(inSwift(t.title), `${t.id}: title not in the app`);
		check(inSwift(t.summary), `${t.id}: summary not in the app`);
	} else {
		const where = t.summary.replace(
			" Your organisation's policy decides which category applies to you.",
			"",
		);
		check(inSwift(where), `${t.id}: region line not in the app: ${where}`);
		check(
			swift.includes(
				'" Your organisation\'s policy decides which category applies to you."',
			),
			`${t.id}: policy line not in the app`,
		);
	}
}

// Colours: Theme.swift gives each fill as red, green, blue fractions.
const hex = (fractions) =>
	`#${fractions
		.map((f) =>
			Math.round(Number(f) * 255)
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`.toUpperCase();
const fillBlock = themeSource.slice(
	themeSource.indexOf("var fill"),
	themeSource.indexOf("var ink"),
);
const inkBlock = themeSource.slice(themeSource.indexOf("var ink"));
for (const [, name, r, g, b] of fillBlock.matchAll(
	/case \.(\w+): Color\(red: ([\d.]+), green: ([\d.]+), blue: ([\d.]+)\)/g,
))
	check(
		severityFill[name] === hex([r, g, b]),
		`fill ${name}: app ${hex([r, g, b])}, page ${severityFill[name]}`,
	);
const darkInk =
	/case ([.\w, ]+): Color\(red: ([\d.]+), green: ([\d.]+), blue: ([\d.]+)\)/.exec(
		inkBlock,
	);
const whiteInk = /case ([.\w, ]+): \.white/.exec(inkBlock);
for (const name of darkInk[1].split(",").map((s) => s.trim().slice(1)))
	check(
		severityInk[name] === hex(darkInk.slice(2)),
		`ink ${name}: app ${hex(darkInk.slice(2))}, page ${severityInk[name]}`,
	);
for (const name of whiteInk[1].split(",").map((s) => s.trim().slice(1)))
	check(severityInk[name] === "#FFFFFF", `ink ${name} should be white`);
check(
	Object.keys(severityFill).length === 7 &&
		Object.keys(severityInk).length === 7,
	"seven severities",
);

// The shared Rust core, when the repo has it: the same test values, ported from the Swift tests.
let rustCases = 0;
if (existsSync(rustTestsPath) && existsSync(rustTablesPath)) {
	const camel = (pascal) => pascal[0].toLowerCase() + pascal.slice(1);
	const rustTests = readFileSync(rustTestsPath, "utf8");
	const tableTests = rustTests.slice(
		0,
		rustTests.indexOf("fn every_table_is_ordered_and_cited"),
	);
	let ids = [];
	for (const line of tableTests.split("\n")) {
		const one = /let t = TableId::(\w+);/.exec(line);
		if (one) ids = [camel(one[1])];
		if (line.includes("for id in [TableId::AcsmFit, TableId::AcsmHighRisk]"))
			ids = ["acsmFit", "acsmHighRisk"];
		const tuple = /^\s*\(([\d.]+), "([^"]+)"\),/.exec(line);
		const direct =
			/assert_eq!\(name\(TableId::(\w+), ([\d.]+)\), "([^"]+)"\)/.exec(line);
		const found = tuple
			? ids.map((id) => [id, tuple[1], tuple[2]])
			: direct
				? [[camel(direct[1]), direct[2], direct[3]]]
				: [];
		for (const [id, value, expected] of found) {
			rustCases++;
			const t = tableById(id);
			const got = classify(t, Number(value)).name;
			check(
				t.bands[classifyCore(tables.indexOf(t), Number(value))].name ===
					expected,
				`WASM: ${id} ${value} expected ${expected}`,
			);
			check(
				got === expected,
				`Rust core test, ${id} ${value} °F: expects "${expected}", tables.ts gives "${got}"`,
			);
		}
	}
	check(
		rustCases === 56,
		`expected 56 Rust core test cases, parsed ${rustCases}`,
	);
	const rust = readFileSync(rustTablesPath, "utf8")
		.replaceAll("\\u{201C}", "“")
		.replaceAll("\\u{201D}", "”");
	for (const t of tables)
		for (const b of t.bands) {
			check(
				rust.includes(`"${b.guidance}"`),
				`${t.id}: guidance not in the Rust core: ${b.guidance}`,
			);
			check(
				rust.includes(`"${b.printedRange}"`),
				`${t.id}: printed range not in the Rust core: ${b.printedRange}`,
			);
			if (b.minF !== null)
				check(
					new RegExp(
						`(?<![\\d.])${b.minF.toFixed(1).replace(".", "\\.")}(?!\\d)`,
					).test(rust),
					`${t.id}: lower bound not in the Rust core: ${b.minF}`,
				);
		}
}

console.log(
	`tables.ts: ${passes} checks passed, ${failures} failed (${cases.length} Swift unit-test cases and ${rustCases} Rust core cases replayed).`,
);

// 3. The rendered page

const urlIndex = process.argv.indexOf("--url");
if (urlIndex !== -1) {
	const url = process.argv[urlIndex + 1];
	const before = failures;
	const onScale = (v) => v >= scaleMin && v <= scaleMax;
	// What to set on the page: unit-test values (expected name from the app's tests), then both
	// sides of every band edge (expected name from tables.ts, which step 1 tied to those tests).
	const plan = new Map();
	for (const c of cases)
		if (onScale(c.value))
			plan.set(`${c.id} ${c.value}`, { ...c, from: "app test" });
	for (const t of tables)
		for (const b of t.bands) {
			if (b.minF === null) continue;
			for (const v of [Math.round(b.minF * 10 - 1) / 10, b.minF]) {
				const key = `${t.id} ${v}`;
				if (onScale(v) && !plan.has(key))
					plan.set(key, {
						id: t.id,
						value: v,
						expected: classify(t, v).name,
						from: "band edge",
					});
			}
		}

	const profile = mkdtempSync(join(tmpdir(), "hc-check-"));
	const chrome = spawn(
		process.env.CHROME_PATH ??
			"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
		[
			"--headless=new",
			"--remote-debugging-port=0",
			`--user-data-dir=${profile}`,
			"--no-first-run",
			"about:blank",
		],
	);
	try {
		const browserUrl = await new Promise((resolve, reject) => {
			chrome.stderr.on("data", (chunk) => {
				const match = /DevTools listening on (ws:\S+)/.exec(String(chunk));
				if (match) resolve(match[1]);
			});
			chrome.on("exit", () => reject(new Error("Chrome exited early")));
		});
		const ws = new WebSocket(browserUrl);
		await new Promise((resolve) =>
			ws.addEventListener("open", resolve, { once: true }),
		);
		let nextId = 0;
		const pending = new Map();
		const events = [];
		ws.addEventListener("message", ({ data }) => {
			const message = JSON.parse(data);
			if (message.id) pending.get(message.id)?.(message);
			else events.push(message);
		});
		const send = (method, params = {}, sessionId) =>
			new Promise((resolve, reject) => {
				const id = ++nextId;
				pending.set(id, (m) =>
					m.error ? reject(new Error(m.error.message)) : resolve(m.result),
				);
				ws.send(JSON.stringify({ id, method, params, sessionId }));
			});
		const { targetId } = await send("Target.createTarget", {
			url: "about:blank",
		});
		const { sessionId } = await send("Target.attachToTarget", {
			targetId,
			flatten: true,
		});
		const page = (method, params) => send(method, params, sessionId);
		await page("Page.enable");
		await page("Runtime.enable");
		// Reduced motion: the colour change is instant, so the ground can be read straight away.
		await page("Emulation.setEmulatedMedia", {
			features: [{ name: "prefers-reduced-motion", value: "reduce" }],
		});
		await page("Page.navigate", { url });
		const evaluate = async (expression) => {
			const r = await page("Runtime.evaluate", {
				expression,
				returnByValue: true,
				awaitPromise: true,
			});
			if (r.exceptionDetails)
				throw new Error(
					r.exceptionDetails.exception?.description ?? r.exceptionDetails.text,
				);
			return r.result.value;
		};
		for (let i = 0; i < 50; i++) {
			await new Promise((resolve) => setTimeout(resolve, 200));
			if (
				await evaluate("!!document.querySelector('.hc-range')").catch(
					() => false,
				)
			)
				break;
		}
		const toHex = (rgb) =>
			`#${rgb
				.match(/\d+/g)
				.slice(0, 3)
				.map((n) => Number(n).toString(16).padStart(2, "0"))
				.join("")}`.toUpperCase();
		for (const item of plan.values()) {
			const t = tableById(item.id);
			const band = classify(t, item.value);
			const seen = JSON.parse(
				await evaluate(`(async () => {
					const radio = document.querySelector('input[name="hc-table"][value="${item.id}"]');
					if (!radio.checked) radio.click();
					const slider = document.querySelector('.hc-range');
					Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(slider, '${item.value}');
					slider.dispatchEvent(new Event('input', { bubbles: true }));
					await new Promise((r) => setTimeout(r, 60));
					const layers = document.querySelectorAll('.hc-layer');
					return JSON.stringify({
						name: document.querySelector('.hc-name').textContent,
						reading: document.querySelector('.hc-reading').textContent,
						valuetext: slider.getAttribute('aria-valuetext'),
						guidance: document.querySelector('.hc-guidance[aria-live]').textContent,
						row: document.querySelector('.hc-row[aria-current] .hc-row-name')?.textContent,
						ground: getComputedStyle(layers[layers.length - 1]).backgroundColor,
						ink: getComputedStyle(document.querySelector('.hc-reading')).color,
					});
				})()`),
			);
			const label = `page, ${item.id} at ${item.value} °F (${item.from})`;
			check(
				seen.name === item.expected,
				`${label}: expected "${item.expected}", page shows "${seen.name}"`,
			);
			check(
				seen.row === item.expected,
				`${label}: marked table row is "${seen.row}"`,
			);
			check(
				seen.reading === formatTemp(item.value),
				`${label}: reading shows "${seen.reading}"`,
			);
			check(
				seen.valuetext === `${formatTemp(item.value)}, ${item.expected}`,
				`${label}: slider text is "${seen.valuetext}"`,
			);
			check(
				seen.guidance === band.guidance,
				`${label}: guidance differs: "${seen.guidance}"`,
			);
			check(
				toHex(seen.ground) === severityFill[band.severity],
				`${label}: ground is ${toHex(seen.ground)}, expected ${severityFill[band.severity]}`,
			);
		}
		const errors = events.filter(
			(e) =>
				e.method === "Runtime.exceptionThrown" ||
				(e.method === "Runtime.consoleAPICalled" && e.params.type === "error"),
		);
		check(errors.length === 0, `page logged ${errors.length} errors`);
		console.log(
			`page: ${plan.size} readings set across ${tables.length} tables, ${failures - before} failed.`,
		);
		ws.close();
	} finally {
		chrome.kill();
		await new Promise((resolve) => chrome.on("exit", resolve));
		rmSync(profile, { recursive: true, force: true });
	}
}

process.exit(failures ? 1 : 0);
