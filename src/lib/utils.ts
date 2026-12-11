import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The app pages add their own theme keys (src/apps/shared/app.css). tailwind-merge has to know
// them, or it reads text-app-hero as a colour and drops it next to text-app-muted.
const twMerge = extendTailwindMerge({
	extend: {
		theme: {
			text: [
				"app-hero",
				"app-title",
				"app-heading",
				"app-lead",
				"app-body",
				"app-small",
				"app-label",
			],
			spacing: ["app-gutter", "app-section", "app-stack", "app-gap"],
			container: ["app", "app-text"],
			radius: ["app-sm", "app", "app-lg", "app-button"],
		},
	},
});

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}
