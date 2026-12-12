#!/usr/bin/env node
// Screenshot a page in headless Chrome at an exact viewport, and report what broke.
//
//   node scripts/shot.mjs http://localhost:5173/evade/ /tmp/evade-390.png            # 390x844 phone
//   node scripts/shot.mjs http://localhost:5173/evade/ /tmp/evade-1440.png --desktop # 1440x900
//   options: --width N --height N --full (whole page) --wait MS (default 1500) --reduced-motion --price (scroll to Price after React mounts)
//
// Chrome's --window-size cannot go below 500 px wide, so this sets the viewport with the
// DevTools device emulation instead. It prints console errors, uncaught exceptions, failed
// requests and horizontal overflow, and exits 1 if there are any. No dependencies (Node 22+).
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name, fallback) => {
	const i = args.indexOf(`--${name}`);
	return i === -1 ? fallback : Number(args[i + 1]);
};
const [url, out] = args.filter(
	(a, i) => !a.startsWith("--") && !/^--(width|height|wait)$/.test(args[i - 1]),
);
if (!url || !out) {
	console.error(
		"usage: node scripts/shot.mjs <url> <out.png> [--desktop] [--full]",
	);
	process.exit(2);
}
const desktop = flag("desktop");
const width = option("width", desktop ? 1440 : 390);
const height = option("height", desktop ? 900 : 844);
const mobile = width <= 500;

const chromePath =
	process.env.CHROME_PATH ??
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const profile = mkdtempSync(join(tmpdir(), "shot-"));
const chrome = spawn(chromePath, [
	"--headless=new",
	"--remote-debugging-port=0",
	`--user-data-dir=${profile}`,
	"--no-first-run",
	"--hide-scrollbars",
	"about:blank",
]);
const browserUrl = await new Promise((resolve, reject) => {
	chrome.stderr.on("data", (chunk) => {
		const match = /DevTools listening on (ws:\S+)/.exec(String(chunk));
		if (match) resolve(match[1]);
	});
	chrome.on("exit", () =>
		reject(new Error("Chrome exited before it was ready")),
	);
});

const ws = new WebSocket(browserUrl);
await new Promise((resolve) =>
	ws.addEventListener("open", resolve, { once: true }),
);
let nextId = 0;
const pending = new Map();
const listeners = [];
ws.addEventListener("message", ({ data }) => {
	const message = JSON.parse(data);
	if (message.id) pending.get(message.id)?.(message);
	else for (const listener of listeners) listener(message);
});
const send = (method, params = {}, sessionId) =>
	new Promise((resolve, reject) => {
		const id = ++nextId;
		pending.set(id, (m) =>
			m.error
				? reject(new Error(`${method}: ${m.error.message}`))
				: resolve(m.result),
		);
		ws.send(JSON.stringify({ id, method, params, sessionId }));
	});

const problems = [];
listeners.push(({ method, params }) => {
	if (method === "Runtime.consoleAPICalled" && params.type === "error")
		problems.push(
			`console.error: ${params.args.map((a) => a.value ?? a.description).join(" ")}`,
		);
	if (method === "Runtime.exceptionThrown")
		problems.push(
			`exception: ${params.exceptionDetails.exception?.description ?? params.exceptionDetails.text}`,
		);
	if (method === "Log.entryAdded" && params.entry.level === "error")
		problems.push(`log: ${params.entry.text} ${params.entry.url ?? ""}`);
	if (method === "Network.responseReceived" && params.response.status >= 400)
		problems.push(`HTTP ${params.response.status}: ${params.response.url}`);
	if (method === "Network.loadingFailed" && !params.canceled)
		problems.push(`request failed: ${params.errorText}`);
});

let exitCode = 0;
try {
	const { targetId } = await send("Target.createTarget", {
		url: "about:blank",
	});
	const { sessionId } = await send("Target.attachToTarget", {
		targetId,
		flatten: true,
	});
	const page = (method, params) => send(method, params, sessionId);
	await Promise.all(
		["Page", "Runtime", "Log", "Network"].map((d) => page(`${d}.enable`)),
	);
	await page("Emulation.setDeviceMetricsOverride", {
		width,
		height,
		deviceScaleFactor: mobile ? 2 : 1,
		mobile,
	});
	if (mobile)
		await page("Emulation.setTouchEmulationEnabled", { enabled: true });
	if (flag("reduced-motion"))
		await page("Emulation.setEmulatedMedia", {
			features: [{ name: "prefers-reduced-motion", value: "reduce" }],
		});
	const loaded = new Promise((resolve) =>
		listeners.push((m) => m.method === "Page.loadEventFired" && resolve()),
	);
	await page("Page.navigate", { url });
	await loaded;
	await new Promise((resolve) => setTimeout(resolve, option("wait", 1500)));

	if (flag("price")) {
		const { result } = await page("Runtime.evaluate", {
			expression: `(() => {
				const section = document.getElementById("price");
				if (!section) return false;
				const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 100;
				scrollTo({ top: section.getBoundingClientRect().top + scrollY - pad, behavior: "instant" });
				return true;
			})()`,
			returnByValue: true,
		});
		if (!result.value) throw new Error("Price section not found");
		await new Promise((resolve) => setTimeout(resolve, 500));
	}

	const { result } = await page("Runtime.evaluate", {
		expression:
			"JSON.stringify([innerWidth, document.documentElement.scrollWidth])",
		returnByValue: true,
	});
	const [viewport, scrollWidth] = JSON.parse(result.value);
	if (scrollWidth > viewport)
		problems.push(
			`horizontal overflow: page is ${scrollWidth}px wide in a ${viewport}px viewport`,
		);

	if (flag("full")) {
		// Scroll through the page first so lazy images and in-view animations have run.
		await page("Runtime.evaluate", {
			awaitPromise: true,
			expression: `(async () => {
				for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) {
					scrollTo(0, y);
					await new Promise((r) => setTimeout(r, 150));
				}
				scrollTo(0, 0);
				await new Promise((r) => setTimeout(r, 300));
			})()`,
		});
	}
	const { data } = await page("Page.captureScreenshot", {
		format: "png",
		captureBeyondViewport: flag("full"),
	});
	writeFileSync(out, Buffer.from(data, "base64"));
	console.log(
		`${out}  ${viewport}x${height}${flag("full") ? " full page" : ""}`,
	);
	for (const problem of problems) console.log(`PROBLEM ${problem}`);
	if (!problems.length)
		console.log("No console errors, failed requests or horizontal overflow.");
	exitCode = problems.length ? 1 : 0;
} catch (error) {
	console.error(error.message);
	exitCode = 2;
} finally {
	ws.close();
	chrome.kill();
	await new Promise((resolve) => chrome.on("exit", resolve));
	rmSync(profile, { recursive: true, force: true });
}
process.exit(exitCode);
