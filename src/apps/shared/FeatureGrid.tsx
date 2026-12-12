import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { type Theme, themed } from "./theme";

export type Feature = {
	title: string;
	body?: string;
	/** Whether the feature is in the free app or needs Pro. Only claim what the listing says. */
	tier?: "free" | "pro";
	icon?: ReactNode;
};

type Props = { features: Feature[]; theme: Theme; className?: string };

/** What is free and what is Pro. Put it inside <Section id="features">. */
export function FeatureGrid({ features, theme, className }: Props) {
	return (
		<ul
			{...themed(
				theme,
				cn(
					"grid gap-app-gap text-app-text sm:grid-cols-2 lg:grid-cols-3",
					className,
				),
			)}
		>
			{features.map((feature) => (
				<li key={feature.title} className="app-card-motion flex flex-col gap-2">
					<div className="app-card-surface flex flex-col gap-2 rounded-app bg-app-surface p-6">
						{feature.icon}
						{feature.tier && (
							<p className="font-app-mono text-app-label text-app-muted">
								{feature.tier === "pro" ? "Pro" : "Free"}
							</p>
						)}
						<h3 className="font-app-display text-app-heading font-semibold">
							{feature.title}
						</h3>
						{feature.body && (
							<p className="text-app-body text-app-muted">{feature.body}</p>
						)}
					</div>
				</li>
			))}
		</ul>
	);
}
