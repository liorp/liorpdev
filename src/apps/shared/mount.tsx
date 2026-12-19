import { type ReactNode, StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

/** Render a page into #root. Call it once from src/apps/<slug>/main.tsx. */
export function mount(page: ReactNode) {
	const el = document.getElementById("root");
	if (!el) throw new Error("No #root element in the entry HTML");
	const tree = <StrictMode>{page}</StrictMode>;
	// Prerender fills #root. Hydrate so the hero image stays the LCP node.
	if (el.childElementCount > 0) hydrateRoot(el, tree);
	else createRoot(el).render(tree);
}
