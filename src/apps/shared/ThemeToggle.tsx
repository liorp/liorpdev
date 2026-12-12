import { useEffect, useSyncExternalStore } from "react";
import { trackThemeToggle } from "./analytics";
import {
	applyTheme,
	effectiveTheme,
	setThemeChoice,
	subscribeTheme,
} from "./themePreference";

/** Sun / moon control in the top bar. Writes an explicit light or dark choice. */
export function ThemeToggle() {
	const mode = useSyncExternalStore(
		subscribeTheme,
		effectiveTheme,
		() => "light" as const,
	);

	// Sync theme-color after mount; the head script already set data-theme.
	useEffect(() => {
		applyTheme();
	}, []);

	const next = mode === "dark" ? "light" : "dark";
	return (
		<button
			type="button"
			aria-label={next === "light" ? "Use light theme" : "Use dark theme"}
			aria-pressed={mode === "dark"}
			onClick={() => {
				setThemeChoice(next);
				trackThemeToggle();
			}}
			className="inline-flex size-11 shrink-0 items-center justify-center rounded-app-button text-app-text hover:bg-app-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text"
		>
			{mode === "dark" ? <SunIcon /> : <MoonIcon />}
		</button>
	);
}

function SunIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			className="size-5"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<circle cx="12" cy="12" r="4" />
			<path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
		</svg>
	);
}

function MoonIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			className="size-5"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M21 14.5A8.5 8.5 0 0 1 9.5 3 7 7 0 1 0 21 14.5z" />
		</svg>
	);
}
