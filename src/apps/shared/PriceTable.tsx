import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { type AppData, hasPro, type PriceRow } from "./data";
import { Section } from "./Section";
import type { Theme } from "./theme";
import { usePriceRows } from "./usePriceRows";

type Props = {
	app: AppData;
	theme: Theme;
	title?: ReactNode;
	intro?: ReactNode;
	className?: string;
};

function PriceAmount({ row }: { row: PriceRow }) {
	return (
		<>
			{row.price}
			{row.sale && (
				<s className="ml-2 font-app-body text-app-small font-normal text-app-muted">
					{row.sale.regular}
				</s>
			)}
		</>
	);
}

function SaleLabel({ row }: { row: PriceRow }) {
	return (
		row.sale && (
			<dd className="col-span-full mt-2 flex items-center gap-2 text-app-small font-semibold">
				<span className="max-w-full shrink-0">{row.sale.message}</span>
				<svg
					aria-hidden="true"
					className="pointer-events-none -my-2 w-16 min-w-0"
					viewBox="0 0 64 32"
				>
					<g className="sale-snow motion-reduce:hidden" fill="currentColor">
						<circle cx="5" r="1.5" />
						<circle cx="14" r="1" />
						<circle cx="51" r="1.5" />
						<circle cx="58" r="1" />
					</g>
					<g
						transform="rotate(12 32 16)"
						fill="#fffaf0"
						stroke="#171721"
						strokeWidth="1.5"
						strokeLinejoin="round"
					>
						<path
							fill="var(--app-accent)"
							d="M19 22Q23 2 35 3Q44 3 46 14L38 10L41 22Z"
						/>
						<path
							fill="#171721"
							opacity=".22"
							stroke="none"
							d="M32 21L38 10L41 22Z"
						/>
						<rect x="16" y="19" width="28" height="8" rx="4" />
						<circle cx="46" cy="14" r="4.5" />
					</g>
				</svg>
			</dd>
		)
	);
}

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
	const rows = usePriceRows(app);
	return (
		<Section
			id="price"
			theme={theme}
			title={title}
			intro={intro}
			className={className}
		>
			{hasPro(app) ? (
				<dl className="grid gap-5 sm:grid-cols-2 sm:gap-8 lg:grid-cols-[1fr_1fr_1fr_1.35fr]">
					{rows.map((row) => (
						<div
							key={row.id}
							className={cn(
								"border-t border-app-line pt-4 max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:items-baseline max-sm:gap-x-2",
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
							<dd className="sm:mt-2 font-app-display text-[clamp(1rem,1.55vw,1.5rem)] tabular-nums">
								<PriceAmount row={row} />
							</dd>
							<SaleLabel row={row} />
							{row.id === "removeAds" && (
								<dd className="col-span-full mt-1 text-app-small text-app-muted">
									One-time purchase
								</dd>
							)}
							{row.hero && (
								<dd className="col-span-full mt-1 text-app-small text-app-muted">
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
								className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 py-5"
							>
								<dt className="font-app-display text-app-body font-semibold">
									{row.label}
								</dt>
								<dd className="text-right text-app-body font-semibold tabular-nums">
									<PriceAmount row={row} />
								</dd>
								<SaleLabel row={row} />
								<dd className="col-span-2 text-app-small text-app-muted">
									{row.note}
								</dd>
							</div>
						))}
					</dl>
				</div>
			)}
			<p className="mt-6 max-w-app-text text-pretty text-app-small text-app-muted">
				US prices. The app shows your local price before you buy.
				{hasPro(app) && " Pro and Remove Ads both turn ads off."}
			</p>
		</Section>
	);
}
