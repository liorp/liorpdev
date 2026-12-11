import { cn } from "@/lib/utils";
import type { AppData } from "./data";
import { StoreButton } from "./StoreButton";
import { type Theme, themed } from "./theme";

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

/** Section 1 of every page: app name, anchors, store button. Sticks to the top. */
export function TopBar({ app, theme, links = defaultLinks, className }: Props) {
	return (
		<header
			{...themed(
				theme,
				cn(
					"sticky top-0 z-40 border-b border-app-line bg-app-bg/85 text-app-text backdrop-blur-md",
					className,
				),
			)}
		>
			<div className="mx-auto flex h-16 max-w-app items-center gap-4 px-app-gutter">
				<a
					href={`/${app.slug}/`}
					className="flex min-h-11 items-center gap-2.5 font-app-display text-app-body font-semibold"
				>
					{app.icon && (
						<img
							src={app.icon}
							alt=""
							width={32}
							height={32}
							className="size-8 rounded-[22%]"
						/>
					)}
					{app.shortName}
				</a>
				<nav
					aria-label="On this page"
					className="ml-auto hidden items-center gap-7 text-app-small text-app-muted sm:flex"
				>
					{links.map((link) => (
						<a key={link.href} href={link.href} className="hover:text-app-text">
							{link.label}
						</a>
					))}
				</nav>
				<StoreButton
					app={app}
					theme={theme}
					size="sm"
					className="ml-auto sm:ml-0"
				/>
			</div>
		</header>
	);
}
