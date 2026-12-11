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
 * Pro Yearly is the featured subscription. For a custom layout, build on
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
	return (
		<Section
			id="price"
			theme={theme}
			title={title}
			intro={intro}
			className={className}
		>
			{hasPro(app) ? (
				<dl className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
					{rows.map((row) => (
						<div
							key={row.id}
							className={cn(
								"border-t border-app-line pt-4",
								row.hero && "border-app-accent",
							)}
						>
							<dt
								className={cn(
									"text-app-small text-app-muted",
									row.hero && "font-semibold text-app-text",
								)}
							>
								{row.label}
							</dt>
							<dd className="mt-2 font-app-display text-[clamp(1rem,1.6vw,1.8rem)] tabular-nums">
								{row.price}
							</dd>
							{row.id === "removeAds" && (
								<dd className="mt-1 text-app-small text-app-muted">
									One-time purchase
								</dd>
							)}
							{row.hero && (
								<dd className="mt-1 text-app-small text-app-muted">
									{row.note}
								</dd>
							)}
						</div>
					))}
				</dl>
			) : (
				<div className="grid items-start gap-app-gap">
					<dl className="divide-y divide-app-line border-y border-app-line">
						{rows.map((row) => (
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
			)}
			<p className="mt-6 max-w-app-text text-app-small text-app-muted">
				US prices. The app shows your local price before you buy.
				{hasPro(app) && " Pro and Remove Ads both turn ads off."}
			</p>
		</Section>
	);
}
