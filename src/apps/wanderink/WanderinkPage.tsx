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
} from "../shared";
import { reveal } from "../shared/motion";
import { InkMap } from "./InkMap";
import { app, theme } from "./theme";

const [mapShot, listShot, statsShot] = app.screenshots;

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
				<section className="overflow-x-clip">
					<div className="mx-auto grid max-w-app items-center gap-x-app-gap gap-y-10 px-app-gutter pt-[clamp(2rem,1rem+3vw,3.5rem)] pb-[clamp(3rem,1.5rem+4vw,4.5rem)] lg:grid-cols-2">
						<div>
							<AppBar app={app} />
							<h1 className="wi-hero-h1 mt-3 max-w-[16ch] text-balance font-app-display font-extrabold sm:mt-6">
								{app.intent}
							</h1>
							<p className="mt-5 max-w-[34rem] text-pretty text-app-lead text-app-muted">
								Tap a country to mark it visited, lived or want. Counts, iCloud
								sync and export are free.
							</p>
							<StoreButton app={app} theme={theme} className="mt-7" />
						</div>
						<div className="wi-paper relative mx-auto grid aspect-square w-full max-w-xl place-items-center overflow-hidden rounded-[1.6rem]">
							<div className="relative w-[42%] rotate-3">
								<PhoneFrame
									shot={heroShot(app)}
									alt="Wanderink map with 9 of 242 countries and 1 of 50 US states marked"
									theme={theme}
									priority
									island
								/>
							</div>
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

				<Section theme={theme} title="How it works" className="pb-0">
					<ol className="grid gap-x-app-gap gap-y-app-stack md:grid-cols-3">
						{steps.map((step, i) => (
							<li ref={reveal} key={step.title} className="flex flex-col">
								<div className="flex-1 pb-8">
									<p
										aria-hidden="true"
										className="grid size-10 place-items-center rounded-full bg-app-accent font-app-display text-app-body font-bold text-app-on-accent"
									>
										{i + 1}
									</p>
									<h3 className="mt-5 font-app-display text-app-heading font-bold">
										<span className="sr-only">Step {i + 1}: </span>
										{step.title}
									</h3>
									<p className="mt-2 max-w-[26rem] text-app-body text-app-muted">
										{step.body}
									</p>
								</div>
								<div className="max-h-[24rem] overflow-hidden rounded-t-app-lg bg-app-surface px-6 pt-8 md:max-h-[27rem] lg:px-8 lg:pt-10">
									<PhoneFrame
										shot={step.shot}
										alt={step.alt}
										theme={theme}
										className="mx-auto max-w-[16.5rem] lg:max-w-[18rem]"
									/>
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
