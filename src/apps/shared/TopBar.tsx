import { cn } from "@/lib/utils";
import { trackSaleBannerClick } from "./analytics";
import type { AppData } from "./data";
import { StoreButton } from "./StoreButton";
import { ThemeToggle } from "./ThemeToggle";
import { type Theme, themed } from "./theme";
import { usePriceRows } from "./usePriceRows";

type Props = {
	app: AppData;
	theme: Theme;
	/** In-page anchors. The defaults match the section ids the shared components use. */
	links?: { href: string; label: string }[];
	className?: string;
};

const defaultLinks = [
	{ href: "#features", label: "Features" },
	{ href: "#price", label: "Price" },
	{ href: "#support", label: "Support" },
];

/** Section 1 of every page: optional sale ribbon, then app name, anchors, store button. Sticks to the top. */
export function TopBar({ app, theme, links = defaultLinks, className }: Props) {
	const offer = usePriceRows(app).find((row) => row.sale);
	return (
		<div className="sticky top-0 z-40">
			{offer?.sale && (
				// In-page jump to #price; biome flags hash links incorrectly here.
				// biome-ignore lint/a11y/useValidAnchor: sale ribbon navigates to #price
				<a
					href="#price"
					data-sale-ribbon
					onClick={() => trackSaleBannerClick(app.slug)}
					{...themed(
						theme,
						"flex h-9 items-center justify-center gap-2.5 bg-app-accent px-3 text-center font-app-body text-xs sm:text-sm text-app-on-accent hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-on-accent",
					)}
				>
					<svg
						aria-hidden="true"
						viewBox="0 0 24 24"
						className="size-4 shrink-0"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.7"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						{[0, 60, 120].map((angle) => (
							<path
								key={angle}
								transform={`rotate(${angle} 12 12)`}
								d="M12 1v22M9 3l3 3 3-3M9 21l3-3 3 3"
							/>
						))}
					</svg>
					<span>
						<strong className="font-semibold">
							{offer.sale.kind === "intro_offer_first_year"
								? `${offer.sale.label}, ${offer.sale.percent}% off your first year of Pro`
								: `${offer.sale.label}: ${offer.label} ${offer.sale.percent}% off`}
						</strong>{" "}
						{offer.sale.until}
					</span>
					<svg
						aria-hidden="true"
						viewBox="0 0 20 20"
						className="size-4 shrink-0"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.8"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path d="M10 3v14m-6-6 6 6 6-6" />
					</svg>
				</a>
			)}
			<header
				{...themed(
					theme,
					cn(
						"border-b border-app-line bg-app-bg/85 text-app-text backdrop-blur-md",
						className,
					),
				)}
			>
				<div className="mx-auto flex h-16 max-w-app items-center justify-between gap-3 px-app-gutter sm:gap-4">
					<a
						href={`/${app.slug}/`}
						className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-app-sm font-app-display text-app-body font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text"
					>
						{app.icon && (
							<img
								src={app.icon}
								alt=""
								width={32}
								height={32}
								className="size-8 shrink-0 rounded-[22%]"
							/>
						)}
						{app.shortName}
					</a>
					<div className="flex min-w-0 shrink items-center gap-2 sm:gap-3">
						<nav
							aria-label="On this page"
							className="hidden items-center gap-7 text-app-small text-app-muted sm:flex"
						>
							{app.tool && (
								<a
									className="hidden rounded-app-sm hover:text-app-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text md:inline"
									href="#tool"
								>
									{app.slug === "cuecard" ? "Prompter" : "Calculator"}
								</a>
							)}
							{links.map((link) => (
								<a
									key={link.href}
									href={link.href}
									className="rounded-app-sm hover:text-app-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text"
								>
									{link.label}
								</a>
							))}
						</nav>
						<div className="flex shrink-0 items-center gap-2">
							{theme.dark && <ThemeToggle />}
							<StoreButton app={app} theme={theme} size="sm" />
						</div>
					</div>
				</div>
			</header>
		</div>
	);
}
