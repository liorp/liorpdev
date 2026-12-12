const toggle = document.querySelector("nav button");

function updateTheme(choice = readSiteTheme()) {
	const dark = applySiteTheme(choice);
	toggle.setAttribute("aria-pressed", String(dark));
	toggle.setAttribute(
		"aria-label",
		dark ? "Use light theme" : "Use dark theme",
	);
}

toggle.onclick = () => {
	const choice =
		document.documentElement.dataset.theme === "dark" ? "light" : "dark";
	try {
		localStorage.setItem("liorp_theme", choice);
	} catch {
		// Keep the choice for this page even when storage is unavailable.
	}
	updateTheme(choice);
};
window.addEventListener("storage", () => updateTheme());
window.addEventListener("pageshow", () => updateTheme());
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () =>
	updateTheme(),
);
updateTheme();
toggle.hidden = false;
