import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { plugin } from "bun";
import { type ComponentType, createElement, StrictMode } from "react";
import { renderToString } from "react-dom/server";

// Page modules import CSS and, on demand, wasm. Neither belongs in this render.
plugin({
	name: "prerender-stubs",
	setup(build) {
		build.onLoad(
			{ filter: /\.(css|wasm|webp|png|jpe?g|gif|svg|woff2?)(\?.*)?$/ },
			() => ({ contents: "export default {}", loader: "js" }),
		);
	},
});

const root = join(import.meta.dir, "..");

const pages = [
	["heatcheck", "HeatCheckPage"],
	["heyfitt", "HeyFittPage"],
	["cashout", "CashoutPage"],
	["acreage", "AcreagePage"],
	["offcut", "OffcutPage"],
	["cuecard", "CuecardPage"],
	["deepwave", "DeepWavePage"],
	["taleme", "TalemePage"],
	["evade", "EvadePage"],
] as const;

const heroSrc: Record<string, string> = {
	heatcheck: "/heatcheck/field.webp",
	heyfitt: "/heyfitt/morning.webp",
	cashout: "/cashout/shift.webp",
	deepwave: "/deepwave/hero.webp",
};

function localDay(now: Date): string {
	const month = String(now.getMonth() + 1).padStart(2, "0");
	const day = String(now.getDate()).padStart(2, "0");
	return `${now.getFullYear()}-${month}-${day}`;
}

function installBrowser(day: string) {
	const memory = new Map<string, string>();
	const storage = {
		getItem: (key: string) => memory.get(key) ?? null,
		setItem: (key: string, value: string) => {
			memory.set(key, value);
		},
		removeItem: (key: string) => {
			memory.delete(key);
		},
		clear: () => {
			memory.clear();
		},
		key: (index: number) => [...memory.keys()][index] ?? null,
		get length() {
			return memory.size;
		},
	};
	const matchMedia = () => ({
		matches: false,
		media: "",
		onchange: null,
		addListener() {},
		removeListener() {},
		addEventListener() {},
		removeEventListener() {},
		dispatchEvent() {
			return false;
		},
	});
	const g = globalThis as typeof globalThis & {
		window: typeof globalThis & { __PRERENDERED_ON?: string };
		__PRERENDERED_ON?: string;
		IntersectionObserver: typeof IntersectionObserver;
		ResizeObserver: typeof ResizeObserver;
	};
	class IntersectionObserver {
		observe() {}
		unobserve() {}
		disconnect() {}
		takeRecords() {
			return [];
		}
	}
	class ResizeObserver {
		observe() {}
		unobserve() {}
		disconnect() {}
	}
	Object.assign(g, {
		window: g,
		document: {
			documentElement: {
				style: {},
				dataset: {},
				classList: { add() {}, remove() {}, contains: () => false },
				setAttribute() {},
				removeAttribute() {},
				getAttribute: () => null,
			},
			body: { style: {}, appendChild() {} },
			head: { appendChild() {}, querySelector: () => null },
			hidden: false,
			getElementById: () => null,
			querySelector: () => null,
			querySelectorAll: () => [],
			addEventListener() {},
			removeEventListener() {},
			createElement: () => ({
				style: {},
				setAttribute() {},
				appendChild() {},
				sheet: null,
			}),
		},
		matchMedia,
		localStorage: storage,
		sessionStorage: storage,
		navigator: { userAgent: "prerender", language: "en-US" },
		requestAnimationFrame: () => 0,
		cancelAnimationFrame() {},
		scrollTo() {},
		IntersectionObserver,
		ResizeObserver,
	});
	g.window.__PRERENDERED_ON = day;
}

const day = localDay(new Date());
installBrowser(day);

for (const [slug, name] of pages) {
	const mod = (await import(`../src/apps/${slug}/${name}.tsx`)) as Record<
		string,
		ComponentType
	>;
	const Page = mod[name];
	if (!Page) throw new Error(`${slug} has no export ${name}`);
	const markup = renderToString(
		createElement(StrictMode, null, createElement(Page)),
	);
	const expected = heroSrc[slug];
	if (expected && !markup.includes(expected)) {
		throw new Error(`${slug} prerender is missing ${expected}`);
	}
	const file = join(root, "dist", slug, "index.html");
	const html = readFileSync(file, "utf8");
	const rootTag = '<div id="root"></div>';
	if (!html.includes(rootTag)) throw new Error(`${slug} has no empty #root`);
	const moduleTag = '<script type="module"';
	if (!html.includes(moduleTag))
		throw new Error(`${slug} has no module script`);
	const stamped = `<script>window.__PRERENDERED_ON=${JSON.stringify(day)}</script>`;
	writeFileSync(
		file,
		html
			.replace(rootTag, `<div id="root">${markup}</div>`)
			.replace(moduleTag, `${stamped}${moduleTag}`),
	);
	console.log(`${slug} ${markup.length} chars`);
}
