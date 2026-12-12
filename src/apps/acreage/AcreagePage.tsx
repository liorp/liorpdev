import { motion, useReducedMotion } from "motion/react";
import type { CSSProperties } from "react";
import {
	AppBar,
	Footer,
	HeroEnter,
	Page,
	PhoneFrame,
	PlanComparison,
	PriceTable,
	Section,
	StoreButton,
	Support,
	TopBar,
} from "../shared";
import { ToolSection } from "../shared/ToolSection";
import { FieldDemo } from "./FieldDemo";
import Rectangle from "./Rectangle";
import { app, corn, dusk, gravel, soil, wheat } from "./theme";

// public/acreage/s1.jpg to s4.jpg: area, walk, distance, share.
const [areaShot, walkShot, distanceShot, shareShot] = app.screenshots;

// How it works. The wording comes from the app's own "How to measure" text and the listing.
const steps = [
	{
		title: "Corners become acres",
		body: "Search an address or jump to your location. In Area mode, tap each corner of your land. Area and perimeter update as you go.",
		shot: areaShot,
		alt: "Acreage with a six-corner field marked on a satellite map. The card reads 124.77 acres and a perimeter of 10,043 ft.",
	},
	{
		title: "Walk for fence length",
		body: "With Pro, tap Walk and walk the edge with the app open. Tap Corner at each corner for straighter sides.",
		shot: walkShot,
		alt: "Acreage recording a GPS walk along a fence line. The panel reads 5,703 ft walked and 72.02 acres so far.",
	},
	{
		title: "Keep three plots free",
		body: "Save the measurement on your iPhone. Share the figures and coordinates as text. Pro adds a picture, KML and GeoJSON.",
		shot: shareShot,
		alt: "The Share screen in Acreage, with a picture of the field and rows for PNG, KML, GeoJSON and text.",
	},
];

const features = [
	{ label: "Satellite maps and address search", free: true },
	{ label: "Area, perimeter and distance", free: true },
	{ label: "Share figures and coordinates as text", free: true },
	{ label: "Saved measurements", free: "3", pro: "Unlimited" },
	{ label: "Names and notes for saved plots", free: false },
	{ label: "Walk a boundary with GPS", free: false },
	{ label: "Side lengths on the map", free: false },
	{ label: "Satellite pictures with measurements", free: false },
	{ label: "KML and GeoJSON export", free: false },
	{ label: "Ad removal", free: false },
];

const out = [0.16, 1, 0.3, 1] as const;

export function AcreagePage() {
	const still = useReducedMotion();
	return (
		<Page theme={corn} className="ac-page">
			{/* 1. Top bar */}
			<TopBar app={app} theme={corn} />

			<main id="main">
				{/* 2. Hero: the land, the headline on the corn, and the readout. */}
				<FieldDemo
					cta={
						<StoreButton app={app} theme={corn} className="w-full lg:w-auto" />
					}
				>
					<HeroEnter>
						<div
							className="app-hero-item"
							style={{ "--i": 0 } as CSSProperties}
						>
							<AppBar app={app} />
						</div>
						<h1
							className="app-hero-item mt-3 max-w-[12em] text-balance font-app-display text-[clamp(2.375rem,1.55rem+3.6vw,4.375rem)] leading-[1.02] font-bold tracking-[-0.02em] sm:mt-6"
							style={{ "--i": 1 } as CSSProperties}
						>
							{app.intent}
						</h1>
						<p
							className="app-hero-item mt-3 max-w-[31rem] text-pretty text-app-body text-app-muted sm:text-app-lead lg:mt-6"
							style={{ "--i": 2 } as CSSProperties}
						>
							{app.answer}
						</p>
					</HeroEnter>
				</FieldDemo>

				{/* 3. How it works: three corners on one boundary line. */}
				<Section
					id="how"
					theme={wheat}
					title="How it works"
					className="ac-rows-wheat"
				>
					<div className="relative">
						<motion.div
							aria-hidden="true"
							className="absolute top-[1.125rem] left-[1.125rem] h-[calc(100%-1.125rem)] w-1 origin-top -translate-x-1/2 rounded-full bg-(--ac-tape) shadow-[0_0_0_1.5px_rgb(70_35_0/0.3)] md:right-0 md:h-1 md:w-auto md:origin-left md:translate-x-0 md:-translate-y-1/2"
							initial={still ? false : { scale: 0 }}
							whileInView={{ scale: 1 }}
							viewport={{ once: true, amount: 0.15 }}
							transition={{ duration: 1.5, ease: out }}
						/>
						<ol className="relative grid gap-y-14 md:grid-cols-3 md:grid-rows-[auto_auto_auto] md:gap-x-app-gap md:gap-y-0">
							{steps.map((step, i) => (
								<li
									key={step.title}
									className="grid grid-cols-[2.25rem_1fr] gap-x-5 md:row-span-3 md:grid-cols-1 md:grid-rows-subgrid"
								>
									<motion.span
										className="ac-corner"
										initial={still ? false : { scale: 0.3, opacity: 0 }}
										whileInView={{ scale: 1, opacity: 1 }}
										viewport={{ once: true, amount: 0.8 }}
										transition={{
											duration: 0.5,
											ease: out,
											delay: 0.15 + i * 0.28,
										}}
									>
										{i + 1}
									</motion.span>
									<div className="md:mt-7">
										<h3 className="font-app-display text-app-heading font-bold">
											{step.title}
										</h3>
										<p className="mt-2 max-w-[22rem] text-app-body text-app-muted">
											{step.body}
										</p>
									</div>
									<PhoneFrame
										shot={step.shot}
										alt={step.alt}
										theme={wheat}
										className="ac-phone col-start-2 mt-7 max-w-[15.5rem] border-black/40 md:col-start-1"
									/>
								</li>
							))}
						</ol>
					</div>
				</Section>

				<Section
					id="features"
					theme={corn}
					title="Free and Pro"
					className="ac-rows-corn"
				>
					<div className="grid items-start gap-app-stack lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
						<div>
							<PlanComparison rows={features} theme={corn} />
							<p className="mt-6 text-app-small text-app-muted">
								When available, watch an ad for one GPS walk or export.
							</p>
						</div>
						<figure className="justify-self-center lg:justify-self-end">
							<PhoneFrame
								shot={distanceShot}
								alt="Distance mode in Acreage. A two-segment fence line on a satellite map reads 5,085 ft."
								theme={corn}
								className="max-w-[15.5rem] shadow-[0_30px_50px_-28px_rgb(0_0_0/0.8)]"
							/>
							<figcaption className="mt-4 max-w-[15.5rem] text-app-small text-app-muted">
								Distance mode measures a line, such as a fence, ditch or
								driveway.
							</figcaption>
						</figure>
					</div>

					<div className="mt-app-section grid items-center gap-x-16 gap-y-app-stack lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
						<div className="max-w-app-text">
							<h3 className="text-balance font-app-display text-app-title font-bold">
								Accuracy
							</h3>
							<div className="mt-5 space-y-4 text-app-body text-app-muted">
								<p>
									Area is computed on the WGS84 ellipsoid, the model of the
									Earth that GPS uses. The calculation is within 0.01% at any
									latitude.
								</p>
								<p>
									The result depends on where you place the points. Imagery can
									be a few meters off. Phone GPS is usually within 3 to 10 m in
									the open.
								</p>
								<p className="text-app-text">
									This is an estimate. Hire a surveyor for legal boundaries.
								</p>
							</div>
						</div>
						<Tolerance />
					</div>
				</Section>

				<ToolSection app={app} theme={corn}>
					<Rectangle />
				</ToolSection>
				{/* 5. Price and 6. Support are whole shared sections. */}
				<PriceTable app={app} theme={soil} className="ac-rows-soil" />
				<Support app={app} theme={gravel} />
			</main>

			{/* 7. Footer */}
			<Footer app={app} theme={dusk} />
		</Page>
	);
}

/**
 * The accuracy figures from the app's support text, drawn to scale: three square plots of
 * 1, 10 and 100 acres, and how far off each is when every point is 1 to 3 m out.
 */
function Tolerance() {
	const plots = [
		{ acres: 100, label: "100-acre farm", off: "under 1%" },
		{ acres: 10, label: "10-acre field", off: "1 to 2%" },
		{ acres: 1, label: "1-acre lot", off: "2 to 7%" },
	];
	// A square plot's side grows with the square root of its area.
	const side = (acres: number) => Math.sqrt(acres / 100) * 100;
	return (
		<figure>
			<figcaption className="text-app-lead">
				If each point is 1 to 3 m off:
			</figcaption>
			<div className="mt-10 grid grid-cols-[minmax(0,1fr)_7.5rem] sm:grid-cols-[minmax(0,22rem)_11rem]">
				<div className="relative aspect-square">
					{plots.map((plot) => (
						<div
							key={plot.acres}
							className="ac-lot absolute bottom-0 left-0"
							style={{
								width: `${side(plot.acres)}%`,
								height: `${side(plot.acres)}%`,
							}}
						/>
					))}
					{/* A rule from each plot's corner out to its label. */}
					{plots.map((plot) => (
						<span
							key={plot.acres}
							aria-hidden="true"
							className="absolute right-0 h-px bg-white/50"
							style={{
								left: `${side(plot.acres)}%`,
								top: `${100 - side(plot.acres)}%`,
							}}
						/>
					))}
					{plots.map((plot) => (
						<span
							key={plot.acres}
							aria-hidden="true"
							className="ac-dot absolute -translate-x-1/2 -translate-y-1/2"
							style={{
								left: `${side(plot.acres)}%`,
								top: `${100 - side(plot.acres)}%`,
							}}
						/>
					))}
				</div>
				<ul className="relative">
					{plots.map((plot) => (
						<li
							key={plot.acres}
							className="absolute right-0 left-0 flex -translate-y-1/2 items-center"
							style={{ top: `${100 - side(plot.acres)}%` }}
						>
							<span
								aria-hidden="true"
								className="h-px w-4 shrink-0 bg-white/50"
							/>
							<span className="pl-2.5 leading-none">
								<span className="block text-app-label text-app-muted sm:text-app-small">
									{plot.label}
								</span>
								<strong className="mt-0.5 block font-app-display text-[1.125rem] sm:text-app-heading">
									{plot.off}
								</strong>
							</span>
						</li>
					))}
				</ul>
			</div>
			<p className="mt-7 text-app-small text-app-muted">
				The three plots are drawn to scale.
			</p>
		</figure>
	);
}
