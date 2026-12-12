import { type ReactNode, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
	type AppData,
	hasPro,
	localDateString,
	type PriceRow,
	upcomingSale,
} from "./data";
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
			<dd className="col-span-full mt-2 text-app-small font-semibold">
				{row.sale.label} {row.sale.until}
				<svg
					aria-hidden="true"
					className="pointer-events-none absolute -right-1 -top-5 w-9 rotate-12"
					viewBox="15 -3 36 32"
				>
					<g
						fill="#fffaf0"
						stroke="#171721"
						strokeWidth="1.5"
						strokeLinejoin="round"
					>
						<path
							fill="var(--app-accent)"
							d="M19 22Q22 -2 35 -2Q45 -2 46 12L38 8L42 22Z"
						/>
						<path
							fill="#171721"
							opacity=".22"
							stroke="none"
							d="M32 21L38 8L42 22Z"
						/>
						<rect x="16" y="19" width="28" height="8" rx="4" />
						<circle cx="46" cy="12" r="4.25" />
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
	const sale = rows.some((row) => row.sale);
	const upcoming = upcomingSale(app, localDateString(new Date()));
	useSnowWind(sale);
	return (
		<Section
			id="price"
			theme={theme}
			title={title}
			intro={intro}
			className={cn(className, sale && "sale-snow")}
		>
			{upcoming && !sale && (
				<p className="mb-4 text-app-small text-app-muted">
					{upcoming.label} starts{" "}
					{new Date(`${upcoming.starts}T00:00:00`).toLocaleDateString("en-US", {
						month: "long",
						day: "numeric",
					})}
					.
				</p>
			)}
			{hasPro(app) ? (
				<dl className="grid gap-5 sm:grid-cols-2 sm:gap-8 lg:grid-cols-[1fr_1fr_1fr_1.35fr]">
					{rows.map((row) => (
						<div
							key={row.id}
							className={cn(
								"relative border-t border-app-line pt-4 max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:items-baseline max-sm:gap-x-2",
								row.hero && "border-app-accent",
								row.sale && "max-sm:mt-2 max-sm:pt-5",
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
								className="relative grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 py-5"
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
				{hasPro(app) &&
					app.prices.removeAds != null &&
					" Pro and Remove Ads both turn ads off."}
			</p>
		</Section>
	);
}

/**
 * Pointer moves sideways over the sale section: a gust blows the snow that way, then dies down.
 * The air has inertia, so the drift builds and fades instead of snapping. Mouse and trackpad only.
 */
function useSnowWind(on: boolean) {
	useEffect(() => {
		const el = on ? document.getElementById("price") : null;
		if (
			!el ||
			!matchMedia(
				"(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
			).matches
		)
			return;
		// px/s sideways for the near layer; it falls at 24px/s, so 36 tilts the path about 56°.
		const MAX = 36;
		let gust = 0;
		let wind = 0;
		let drift = 0;
		let last = 0;
		let frame = 0;
		const tick = (now: number) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			gust *= Math.exp(-dt * 1.5);
			wind += (gust - wind) * (1 - Math.exp(-dt * 2.5));
			drift += wind * dt;
			el.style.setProperty("--drift", drift.toFixed(2));
			frame =
				Math.abs(gust) + Math.abs(wind) > 0.3 ? requestAnimationFrame(tick) : 0;
		};
		const move = (event: PointerEvent) => {
			gust = Math.max(-MAX, Math.min(MAX, gust + event.movementX * 0.4));
			if (frame) return;
			last = performance.now();
			frame = requestAnimationFrame(tick);
		};
		el.addEventListener("pointermove", move);
		return () => {
			cancelAnimationFrame(frame);
			el.removeEventListener("pointermove", move);
		};
	}, [on]);
}
