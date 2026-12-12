import { cn } from "@/lib/utils";
import type { AppData } from "./data";
import { type Theme, themed } from "./theme";

type Props = {
	app: AppData;
	theme: Theme;
	/** "sm" for the top bar, "md" for the hero. */
	size?: "sm" | "md";
	className?: string;
};

/**
 * The one call to action. Links to the App Store when the app is live (app.storeUrl) and
 * reads "Coming to the App Store" until then. Do not hard-code either state in a page.
 */
export function StoreButton({ app, theme, size = "md", className }: Props) {
	const shape = cn(
		"inline-flex items-center justify-center whitespace-nowrap rounded-app-button font-app-body font-semibold",
		size === "sm"
			? "min-h-11 px-4 text-app-label"
			: "min-h-13 px-7 text-app-body",
	);
	const label =
		size === "sm" ? (
			<>
				<span className="sm:hidden">App Store</span>
				<span className="hidden sm:inline">Download on the App Store</span>
			</>
		) : (
			"Download on the App Store"
		);
	const pending =
		size === "sm" ? (
			<>
				<span className="sm:hidden">Coming soon</span>
				<span className="hidden sm:inline">Coming to the App Store</span>
			</>
		) : (
			"Coming to the App Store"
		);
	if (!app.storeUrl)
		return (
			<span
				{...themed(
					theme,
					cn(shape, "border border-app-line text-app-muted", className),
				)}
			>
				{pending}
			</span>
		);
	return (
		<a
			href={app.storeUrl}
			{...themed(
				theme,
				cn(
					shape,
					"bg-app-accent text-app-on-accent outline-offset-4 focus-visible:outline-2 focus-visible:outline-app-accent",
					className,
				),
			)}
		>
			{label}
		</a>
	);
}
