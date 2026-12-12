#!/usr/bin/env bun
import { mkdirSync, writeFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
/**
 * Axe WCAG 2.2 AA audit across landing pages in light/dark × 390/1280.
 * Usage: bun scripts/a11y-audit.mjs [baseUrl]
 */
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:4320";
const pages = [
	"/",
	"/offcut/",
	"/heatcheck/",
	"/cashout/",
	"/acreage/",
	"/cuecard/",
	"/deepwave/",
	"/heyfitt/",
	"/evade/",
	"/taleme/",
	"/support/",
	"/privacy/",
	"/terms/",
];
const themes = ["light", "dark"];
const viewports = [
	{ name: "390", width: 390, height: 844 },
	{ name: "1280", width: 1280, height: 900 },
];

const outDir = "/private/tmp/claude-501/s/003340992405/scratchpad/a11y-audit";
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const results = [];
let totalViolations = 0;
let seriousCritical = 0;

for (const path of pages) {
	for (const theme of themes) {
		for (const vp of viewports) {
			const context = await browser.newContext({
				viewport: { width: vp.width, height: vp.height },
				colorScheme: theme,
			});
			await context.addInitScript((t) => {
				try {
					localStorage.setItem("liorp_theme", t);
				} catch {}
				document.documentElement.dataset.theme = t;
			}, theme);
			const page = await context.newPage();

			const url = `${base}${path}`;
			try {
				await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
				await page.waitForTimeout(800);
				const axe = await new AxeBuilder({ page })
					.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
					.analyze();
				const key = `${path}|${theme}|${vp.name}`;
				const violations = axe.violations.map((v) => ({
					id: v.id,
					impact: v.impact,
					description: v.description,
					help: v.help,
					helpUrl: v.helpUrl,
					nodes: v.nodes.length,
					targets: v.nodes.slice(0, 8).map((n) => n.target),
					failureSummary: v.nodes[0]?.failureSummary?.slice(0, 400),
				}));
				for (const v of violations) {
					totalViolations += 1;
					if (v.impact === "serious" || v.impact === "critical")
						seriousCritical += 1;
				}
				results.push({
					path,
					theme,
					viewport: vp.name,
					url,
					violations,
					passes: axe.passes.length,
					incomplete: axe.incomplete.map((i) => i.id),
				});
				console.log(
					`${key}: ${violations.length} violations (${violations.map((v) => `${v.impact}:${v.id}`).join(", ") || "none"})`,
				);
			} catch (err) {
				console.error(`FAIL ${url}:`, err.message);
				results.push({
					path,
					theme,
					viewport: vp.name,
					url,
					error: String(err.message),
					violations: [],
				});
			}
			await context.close();
		}
	}
}

await browser.close();

const summary = {
	base,
	totalRuns: results.length,
	totalViolationRules: totalViolations,
	seriousCritical,
	byPage: {},
};
for (const r of results) {
	if (!summary.byPage[r.path]) summary.byPage[r.path] = [];
	const list = summary.byPage[r.path];
	list.push({
		theme: r.theme,
		viewport: r.viewport,
		count: r.violations.length,
		seriousCritical: r.violations.filter(
			(v) => v.impact === "serious" || v.impact === "critical",
		).length,
		ids: r.violations.map((v) => `${v.impact}:${v.id}`),
		error: r.error,
	});
}

writeFileSync(
	`${outDir}/results.json`,
	JSON.stringify({ summary, results }, null, 2),
);
writeFileSync(`${outDir}/summary.json`, JSON.stringify(summary, null, 2));

const unique = new Map();
for (const r of results) {
	for (const v of r.violations) {
		const k = `${v.id}@@${r.path}`;
		if (!unique.has(k))
			unique.set(k, {
				id: v.id,
				impact: v.impact,
				help: v.help,
				pages: new Set(),
				themes: new Set(),
				viewports: new Set(),
				targets: v.targets,
				failureSummary: v.failureSummary,
			});
		const u = unique.get(k);
		u.pages.add(r.path);
		u.themes.add(r.theme);
		u.viewports.add(r.viewport);
	}
}
const flat = [...unique.values()].map((u) => ({
	...u,
	pages: [...u.pages],
	themes: [...u.themes],
	viewports: [...u.viewports],
}));
writeFileSync(`${outDir}/unique.json`, JSON.stringify(flat, null, 2));

console.log("\n=== SUMMARY ===");
console.log(`Runs: ${results.length}`);
console.log(`Violation rule hits: ${totalViolations}`);
console.log(`Serious/critical hits: ${seriousCritical}`);
console.log(`Unique rule×page: ${flat.length}`);
console.log(`Wrote ${outDir}/results.json`);
