import { type ReactNode, useEffect } from "react";
import { cn } from "@/lib/utils";
import { initAnalytics } from "./analytics";
import { type Theme, themed } from "./theme";

type Props = { theme: Theme; children: ReactNode; className?: string };

/**
 * The page shell. Sets the theme for everything inside, paints the canvas behind the page in
 * the theme background, and gives keyboard users a skip link to <main id="main">.
 */
export function Page({ theme, children, className }: Props) {
	// The palette goes on <html> too, so the canvas past the page edges (overscroll, the
	// iOS bounce) is the theme background in both light and dark mode. app.css paints it.
	useEffect(() => {
		const root = document.documentElement;
		const { className, style } = themed(theme);
		for (const [key, value] of Object.entries(style))
			if (key.startsWith("--")) root.style.setProperty(key, String(value));
		root.style.background = "var(--app-bg)";
		root.style.colorScheme = theme.dark ? "" : theme.scheme;
		root.classList.add(...className.split(" ").filter(Boolean));
	}, [theme]);
	// Resolve deep links only after React has committed the sections.
	useEffect(() => {
		const id = decodeURIComponent(location.hash.slice(1));
		if (id)
			document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
	}, []);
	// One GA4 load for every app page (slug from the path).
	useEffect(() => {
		const slug = location.pathname.split("/").filter(Boolean)[0];
		if (slug) initAnalytics(slug);
	}, []);
	return (
		<div
			{...themed(
				theme,
				cn(
					"min-h-dvh bg-app-bg font-app-body text-app-body text-app-text antialiased",
					className,
				),
			)}
		>
			<a
				href="#main"
				className="sr-only rounded-app-sm bg-app-accent px-4 py-3 text-app-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
			>
				Skip to content
			</a>
			{children}
		</div>
	);
}
