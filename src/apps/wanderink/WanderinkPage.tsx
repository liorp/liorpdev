import {
	AppBar,
	Footer,
	heroShot,
	Page,
	PhoneFrame,
	PlanComparison,
	PriceTable,
	Section,
	StoreButton,
	Support,
	TopBar,
	themed,
} from "../shared";
import { reveal } from "../shared/motion";
import { InkMap } from "./InkMap";
import { app, paper, theme } from "./theme";

const [mapShot, listShot, statsShot] = app.screenshots;

// The headline is the listing's intent; the word "inked" gets the ink.
const [beforeInk, afterInk] = app.intent.split("inked");
const headline =
	afterInk === undefined ? (
		app.intent
	) : (
		<>
			{beforeInk}
			<span className="wi-ink">inked</span>
			{afterInk}
		</>
	);

const steps = [
	{
		title: "Tap a country",
		body: "Open the map and tap any country. Each tap moves it through visited, lived, want and clear.",
		shot: mapShot,
		alt: "Wanderink world map with some countries filled in as visited",
	},
	{
		title: "Read your counts",
		body: "Stats shows countries visited, percent of the world, US states out of 50 and UN members out of 193.",
		shot: statsShot,
		alt: "Wanderink stats with country counts and percent of the world",
	},
	{
		title: "Keep the list",
		body: "Search the list by continent, then export CSV or JSON when you want a copy outside the app.",
		shot: listShot,
		alt: "Wanderink list of countries grouped by continent",
	},
];

const matrix: { label: string; detail?: string; free: boolean }[] = [
	{ label: "All 242 countries, marked visited, lived or want", free: true },
	{ label: "US states", free: true },
	{
		label:
			"Counts, percent of the world, US states out of 50, UN members out of 193",
		free: true,
	},
	{ label: "iCloud sync", free: true },
	{ label: "CSV and JSON export and import", free: true },
	{
		label:
			"States and provinces for Canada, Australia, Mexico, Brazil and India",
		free: false,
	},
	{ label: "A year timeline and a continent chart", free: false },
	{ label: "First and last visit dates and a note", free: false },
	{ label: "A poster image and map color themes", free: false },
	{ label: "Home Screen widget", free: false },
];

export function WanderinkPage() {
	return (
		<Page theme={theme} className="wi-page">
			<TopBar app={app} theme={theme} />
			<main id="main">
				{/* Paper in both modes: the map art is a sheet on a desk. */}
				<section
					{...themed(
						paper,
						"wi-hero relative overflow-x-clip bg-app-bg text-app-text",
					)}
				>
					<div className="mx-auto flex max-w-app flex-col items-center px-app-gutter pt-[clamp(2.5rem,1rem+5vw,5.5rem)] text-center">
						<AppBar app={app} />
						<h1 className="wi-hero-h1 mt-6 max-w-[15ch] text-balance font-app-display sm:mt-8">
							{headline}
						</h1>
						<p className="mt-6 max-w-[32rem] text-pretty text-app-lead text-app-muted">
							Tap a country to mark it visited, lived or want. Counts, iCloud
							sync and export are free.
						</p>
						<StoreButton app={app} theme={paper} className="mt-8" />
					</div>
					<div className="relative mx-auto mt-[clamp(2.5rem,1rem+4vw,4.5rem)] max-w-[80rem] px-app-gutter pb-[clamp(3rem,1rem+6vw,7rem)]">
						{/* map.webp: made with Gemini image generation through AGY on 2026-12-16 from a
						    written prompt (inked world map on paper, a pen; no people, no lettering). */}
						<img
							src="/wanderink/map.webp"
							srcSet="/wanderink/map-760.webp 760w, /wanderink/map.webp 1344w"
							sizes="(min-width: 80rem) 76rem, 100vw"
							width={1344}
							height={756}
							alt=""
							fetchPriority="high"
							decoding="async"
							className="wi-sheet block h-auto w-full"
						/>
						<div className="relative mx-auto -mt-[18%] w-[min(62vw,17rem)] lg:absolute lg:right-[7%] lg:bottom-[clamp(1rem,4vw,4rem)] lg:mt-0 lg:w-[clamp(13rem,19vw,17rem)]">
							<PhoneFrame
								shot={heroShot(app)}
								alt="Wanderink map with 9 of 242 countries and 1 of 50 US states marked"
								theme={paper}
								priority
								island
								className="wi-hero-phone"
							/>
						</div>
					</div>
				</section>

				<Section
					theme={theme}
					title="Ink the countries you have been"
					intro="The outlines are the same Natural Earth countries the app ships, simplified for this page. A fourth tap clears a country."
					className="bg-app-surface"
				>
					<InkMap />
				</Section>

				<Section theme={theme} title="How it works">
					<ol className="grid gap-x-app-gap gap-y-[clamp(3.5rem,2rem+5vw,5rem)] md:grid-cols-3">
						{steps.map((step, i) => (
							<li ref={reveal} key={step.title} className="flex flex-col">
								<div className="wi-taped mx-auto w-[min(70vw,15.5rem)]">
									<PhoneFrame shot={step.shot} alt={step.alt} theme={theme} />
								</div>
								<div className="mt-10 flex gap-4">
									<p
										aria-hidden="true"
										className="font-app-display text-[2.75rem] leading-none text-app-accent"
									>
										{i + 1}
									</p>
									<div>
										<h3 className="font-app-display text-app-heading">
											<span className="sr-only">Step {i + 1}: </span>
											{step.title}
										</h3>
										<p className="mt-2 max-w-[26rem] text-app-body text-app-muted">
											{step.body}
										</p>
									</div>
								</div>
							</li>
						))}
					</ol>
				</Section>

				<Section
					id="features"
					theme={theme}
					title="The whole world stays free to mark"
					intro="Pro adds the other state maps, dates, notes, charts, a poster and themes."
				>
					<PlanComparison rows={matrix} theme={theme} />
					<div className="mt-8 max-w-app-text space-y-4 text-app-body text-app-muted">
						<p>
							The free version shows a banner ad on List and Stats. Remove Ads
							is a one-time purchase and leaves Pro features locked.
						</p>
						<p>
							Country and state outlines come from Natural Earth 1:50m public
							domain data, bundled with the app. The map covers the whole world
							and works without a network.
						</p>
					</div>
				</Section>

				<PriceTable app={app} theme={theme} className="bg-app-surface" />
				<Support app={app} theme={theme} />
			</main>
			<Footer app={app} theme={theme} />
		</Page>
	);
}
