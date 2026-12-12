import { useEffect, useState } from "react";

export const initialPosts = [
	{
		date: "2026-04-26",
		title: "Always Be Cooking",
		url: "https://blog.liorp.dev/blog/essays/ai/always-be-cooking/",
	},
	{
		date: "2026-01-08",
		title: "Teaching AI Your Codebase: From Sub-Agents to Skills",
		url: "https://blog.liorp.dev/blog/software-engineering/ai/from-subagents-to-skills/",
	},
	{
		date: "2026-01-02",
		title: "From LLM-Assisted Coding to LLM-Driven Development",
		url: "https://blog.liorp.dev/blog/software-engineering/ai/from-llm-assisted-to-llm-driven-development/",
	},
];

export function useBlogPosts() {
	const [posts, setPosts] = useState(initialPosts);
	useEffect(() => {
		const controller = new AbortController();
		async function refresh() {
			const response = await fetch("https://blog.liorp.dev/feed.xml", {
				signal: controller.signal,
			});
			if (!response.ok) return;
			const feed = new DOMParser().parseFromString(
				await response.text(),
				"application/xml",
			);
			if (feed.querySelector("parsererror")) return;
			const latest = Array.from(feed.querySelectorAll("feed > entry"))
				.flatMap((entry) => {
					const title = entry.querySelector("title")?.textContent?.trim();
					const url = entry
						.querySelector('link[rel="alternate"], link:not([rel])')
						?.getAttribute("href");
					const date = (
						entry.querySelector("published") ?? entry.querySelector("updated")
					)?.textContent
						?.trim()
						.slice(0, 10);
					if (
						!title ||
						!url?.startsWith("https://blog.liorp.dev/") ||
						!date ||
						!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
						Number.isNaN(Date.parse(date))
					)
						return [];
					return [{ title, url, date }];
				})
				.sort((a, b) => b.date.localeCompare(a.date))
				.slice(0, 3);
			if (latest.length === 3) setPosts(latest);
		}
		refresh().catch(() => {
			/* Keep the offline posts. */
		});
		return () => controller.abort();
	}, []);
	return posts;
}
