import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { reveal } from "./motion";
import { type Theme, themed } from "./theme";

type Props = {
	/** Anchor id. Use "features" for the features section so the top bar link works. */
	id?: string;
	theme: Theme;
	title?: ReactNode;
	intro?: ReactNode;
	children: ReactNode;
	/** Classes for the <section> (background, borders). */
	className?: string;
	/** Classes for the inner container. */
	innerClassName?: string;
};

/**
 * The shared section rhythm: full-width band, vertical padding from the spacing scale, page
 * container, and an optional h2 with intro. Pass a different theme to give one band its own palette.
 */
export function Section({
	id,
	theme,
	title,
	intro,
	children,
	className,
	innerClassName,
}: Props) {
	return (
		<section
			id={id}
			{...themed(
				theme,
				cn("bg-app-bg py-app-section text-app-text", className),
			)}
		>
			<div
				ref={title || id || intro ? reveal : undefined}
				className={cn("mx-auto max-w-app px-app-gutter", innerClassName)}
			>
				{(title || intro) && (
					<header className="mb-app-stack max-w-app-text">
						{title && (
							<h2 className="text-balance font-app-display text-app-title font-bold">
								{title}
							</h2>
						)}
						{intro && (
							<p className="mt-4 text-pretty text-app-lead text-app-muted">
								{intro}
							</p>
						)}
					</header>
				)}
				{children}
			</div>
		</section>
	);
}
