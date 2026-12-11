import { type ReactNode, StrictMode } from "react";
import { createRoot } from "react-dom/client";

/** Render a page into #root. Call it once from src/apps/<slug>/main.tsx. */
export function mount(page: ReactNode) {
	const el = document.getElementById("root");
	if (!el) throw new Error("No #root element in the entry HTML");
	createRoot(el).render(<StrictMode>{page}</StrictMode>);
}
