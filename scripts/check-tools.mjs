import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { apps } from "../src/apps/data.gen.ts";
import { redirects } from "../vercel.json";

const sitemap = readFileSync("public/sitemap.xml", "utf8");
const links = readFileSync("public/llms.txt", "utf8");
for (const { slug, tool } of Object.values(apps)) {
	if (!tool) continue;
	const html = readFileSync(`${slug}/index.html`, "utf8");
	const url = `https://www.liorp.dev/${slug}/`;
	assert(html.includes(`rel="canonical" href="${url}"`), slug);
	const graph = JSON.parse(
		html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1],
	)["@graph"];
	const web = graph.find((item) => item["@type"] === "WebApplication");
	assert.equal(web.url, `${url}#tool`);
	assert.equal(web.name, tool.title);
	assert(links.includes(web.url), slug);
	assert(sitemap.includes(`<loc>${url}</loc>`), slug);
}
for (const { source, destination, permanent } of redirects) {
	if (!destination.endsWith("#tool")) continue;
	assert(permanent, source);
	assert(!sitemap.includes(source) && !links.includes(source), source);
}
