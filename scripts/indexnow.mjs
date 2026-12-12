#!/usr/bin/env bun
/**
 * Ping IndexNow with every URL in public/sitemap.xml.
 * Run after merge/deploy: bun run indexnow
 * Does not run during local check/build.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const HOST = "www.liorp.dev";
const SITEMAP = join(ROOT, "public/sitemap.xml");

const keyFile = readdirSync(join(ROOT, "public")).find((f) =>
	/^[a-f0-9]{32}\.txt$/i.test(f),
);
if (!keyFile) {
	console.error("No IndexNow key file (32 hex chars .txt) in public/");
	process.exit(1);
}
const key = keyFile.replace(/\.txt$/i, "");

const xml = readFileSync(SITEMAP, "utf8");
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urls.length) {
	console.error("No URLs in sitemap");
	process.exit(1);
}

const body = {
	host: HOST,
	key,
	keyLocation: `https://${HOST}/${key}.txt`,
	urlList: urls,
};

const res = await fetch("https://api.indexnow.org/indexnow", {
	method: "POST",
	headers: { "Content-Type": "application/json; charset=utf-8" },
	body: JSON.stringify(body),
});

const text = await res.text();
console.log(res.status, text || "(empty body)");
console.log(`Submitted ${urls.length} URLs with key ${key}`);
if (!res.ok) process.exit(1);
