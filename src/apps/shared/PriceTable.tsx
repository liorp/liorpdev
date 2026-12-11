import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { type AppData, hasPro, priceRows } from "./data";
import { Section } from "./Section";
import type { Theme } from "./theme";

type Props = {
	app: AppData;
	theme: Theme;
	title?: ReactNode;
	intro?: ReactNode;
	className?: string;
};

/**
 * Section 5 of every page (id="price"). Prices come from pricing.json through data.gen.ts.
 * Lifetime is the featured option when the app sells it. For a custom layout, build on
 * priceRows(app) and keep its labels, prices and notes.
 */
export function PriceTable({
	app,
	theme,
	title = "Price",
	intro,
	className,
}: Props) {
	const rows = priceRows(app);
	const hero = rows.find((row) => row.hero);
	const rest = rows.filter((row) => !row.hero);
	return (
		<Section
			id="price"
			theme={theme}
			title={title}
			intro={intro}
			className={className}
		>
			<div
				className={cn(
					"grid items-start gap-app-gap",
					hero && "lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
				)}
			>
				{hero && (
					<div className="rounded-app-lg bg-app-accent p-8 text-app-on-accent">
						<h3 className="font-app-display text-app-heading font-semibold">
							{hero.label}
						</h3>
						<p className="mt-3 font-app-display text-app-title font-bold">
							{hero.price}
						</p>
						<p className="mt-2 text-app-body">{hero.note}</p>
					</div>
				)}
				<dl className="divide-y divide-app-line border-y border-app-line">
					{rest.map((row) => (
						<div
							key={row.id}
							className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 py-4"
						>
							<dt className="font-app-display text-app-body font-semibold">
								{row.label}
							</dt>
							<dd className="text-right text-app-body font-semibold tabular-nums">
								{row.price}
							</dd>
							<dd className="col-span-2 text-app-small text-app-muted">
								{row.note}
							</dd>
						</div>
					))}
				</dl>
			</div>
			<p className="mt-6 max-w-app-text text-app-small text-app-muted">
				US prices. The app shows your local price before you buy.
				{hasPro(app) && " Pro and Remove Ads both turn ads off."}
			</p>
		</Section>
	);
}
