/** localStorage key for an explicit light/dark choice. Absent means follow the system. */
export const THEME_KEY = "liorp_theme";

export type ThemeChoice = "light" | "dark";

const listeners = new Set<() => void>();

function notify() {
	for (const listener of listeners) listener();
}

/** The stored choice, or null when the page should follow prefers-color-scheme. */
export function readThemeChoice(): ThemeChoice | null {
	try {
		const value = localStorage.getItem(THEME_KEY);
		return value === "light" || value === "dark" ? value : null;
	} catch {
		return null;
	}
}

/** Light or dark in force right now (choice, else the system setting). */
export function effectiveTheme(
	choice: ThemeChoice | null = readThemeChoice(),
): ThemeChoice {
	if (choice) return choice;
	return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Keep theme-color meta tags in step with the effective mode. */
export function syncThemeColor(mode: ThemeChoice) {
	const metas = [
		...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
	];
	if (metas.length === 0) return;

	for (const meta of metas) {
		if (!meta.dataset.light && !meta.dataset.dark) {
			const media = meta.media ?? "";
			if (media.includes("dark")) meta.dataset.dark = meta.content;
			else if (media.includes("light")) meta.dataset.light = meta.content;
			else {
				meta.dataset.light = meta.content;
				meta.dataset.dark = meta.content;
			}
		}
	}

	const light =
		metas.find((meta) => meta.dataset.light)?.dataset.light ?? metas[0].content;
	const dark =
		metas.find((meta) => meta.dataset.dark)?.dataset.dark ??
		metas[metas.length - 1].content;
	const content = mode === "dark" ? dark : light;
	const choice = readThemeChoice();

	if (choice) {
		for (const meta of metas) {
			meta.content = content;
			meta.removeAttribute("media");
		}
		return;
	}

	if (metas.length === 1) {
		metas[0].content = content;
		metas[0].removeAttribute("media");
		return;
	}

	for (const meta of metas) {
		if (meta.dataset.dark && !meta.dataset.light) {
			meta.content = dark;
			meta.media = "(prefers-color-scheme: dark)";
		} else if (meta.dataset.light && !meta.dataset.dark) {
			meta.content = light;
			meta.media = "(prefers-color-scheme: light)";
		} else {
			meta.content = content;
			meta.removeAttribute("media");
		}
	}
}

/** Apply data-theme on <html> and refresh theme-color. */
export function applyTheme(choice: ThemeChoice | null = readThemeChoice()) {
	const root = document.documentElement;
	if (choice) root.setAttribute("data-theme", choice);
	else root.removeAttribute("data-theme");
	syncThemeColor(effectiveTheme(choice));
	notify();
}

/** Remember an explicit light or dark choice and apply it. */
export function setThemeChoice(choice: ThemeChoice) {
	try {
		localStorage.setItem(THEME_KEY, choice);
	} catch {
		/* private mode */
	}
	applyTheme(choice);
}

/** useSyncExternalStore: subscribe to choice changes and system scheme flips. */
export function subscribeTheme(onStoreChange: () => void) {
	listeners.add(onStoreChange);
	const mq = matchMedia("(prefers-color-scheme: dark)");
	mq.addEventListener("change", onStoreChange);
	const onStorage = (event: StorageEvent) => {
		if (event.key === THEME_KEY || event.key === null) onStoreChange();
	};
	window.addEventListener("storage", onStorage);
	return () => {
		listeners.delete(onStoreChange);
		mq.removeEventListener("change", onStoreChange);
		window.removeEventListener("storage", onStorage);
	};
}
