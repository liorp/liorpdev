import { cn } from "@/lib/utils";
import {
	type Placement,
	trackStoreClick,
	withAppStoreCampaign,
} from "./analytics";
import type { AppData } from "./data";
import { type Theme, themed } from "./theme";

type Props = {
	app: AppData;
	theme: Theme;
	/** "sm" for the top bar, "md" for the hero. */
	size?: "sm" | "md";
	/** Where the button sits. Defaults from size: sm → topbar, md → hero. */
	placement?: Placement;
	className?: string;
};

/**
 * The one call to action. Links to the App Store when the app is live (app.storeUrl) and
 * reads "Coming to the App Store" until then. Do not hard-code either state in a page.
 * Campaign params (ct, mt, pt when set) are applied at click time.
 */
export function StoreButton({
	app,
	theme,
	size = "md",
	placement = size === "sm" ? "topbar" : "hero",
	className,
}: Props) {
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
	const storeUrl = app.storeUrl;
	if (!storeUrl)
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
			href={storeUrl}
			onClick={(e) => {
				const href = withAppStoreCampaign(storeUrl, app.slug, placement);
				e.currentTarget.href = href;
				trackStoreClick(app.slug, placement, "app_store");
			}}
			{...themed(
				theme,
				cn(
					shape,
					(size === "sm" ||
						(app.slug !== "heatcheck" && app.slug !== "cashout")) &&
						"app-btn-motion",
					"bg-app-accent text-app-on-accent outline-offset-4 focus-visible:outline-2 focus-visible:outline-app-accent",
					className,
				),
			)}
		>
			{label}
		</a>
	);
}
