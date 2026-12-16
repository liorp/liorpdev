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
import { GustHours } from "./GustHours";
import { app, night, sky, theme } from "./theme";

const [nowShot, hoursShot, spotsShot, limitsShot] = app.screenshots;

const checks = [
	"Wind",
	"Gusts",
	"Wind higher up",
	"Rain",
	"Cloud",
	"Temperature",
	"Kp",
	"Daylight",
];

const steps = [
	{
		title: "Open it where you fly",
		body: "Tap Use current location or pick a saved spot. This hour's verdict loads first.",
		shot: nowShot,
		alt: "Liftwind Now screen with a Fly verdict, wind, gusts, rain, temperature and Kp",
	},
	{
		title: "Read the hours",
		body: "Each of the next 6 hours gets Fly, Caution or No fly. A failing check shows its value and your limit.",
		shot: hoursShot,
		alt: "Liftwind listing the next hours with a verdict on each row",
	},
	{
		title: "Set your limits once",
		body: "Pick a drone preset, then edit any limit. Every hour is judged against the limits you set.",
		shot: limitsShot,
		alt: "Liftwind limits screen for wind, gusts, rain, temperature, Kp and daylight",
	},
];

const matrix: { label: string; detail?: string; free: boolean }[] = [
	{ label: "The verdict for this hour", free: true },
	{
		label: "The next 6 hours, every day",
		detail: "No time limit.",
		free: true,
	},
	{
		label:
			"Wind, gusts, wind higher up, rain, cloud, temperature, Kp and daylight",
		free: true,
	},
	{ label: "One drone preset and your own limits", free: true },
	{ label: "One saved spot", free: true },
	{ label: "The 7-day hourly forecast", free: false },
	{ label: "Unlimited saved spots", free: false },
	{
		label: "An alert when a saved spot turns flyable",
		detail: "You choose the window.",
		free: false,
	},
	{ label: "Home and Lock Screen widgets", free: false },
];

export function LiftwindPage() {
	return (
		<Page theme={theme} className="lw-page">
			<TopBar app={app} theme={theme} />
			<main id="main">
				{/* Light in both modes: the sky art is a daytime scene. */}
				<section
					{...themed(
						sky,
						"lw-hero relative isolate overflow-hidden bg-app-bg text-app-text",
					)}
				>
					{/* sky.webp: made with Gemini image generation through AGY on 2026-12-16 from a
					    written prompt (screen-print sky, pines, a small drone; no people, no text). */}
					<img
						src="/liftwind/sky.webp"
						srcSet="/liftwind/sky-760.webp 760w, /liftwind/sky.webp 1344w"
						sizes="100vw"
						width={1344}
						height={756}
						alt=""
						fetchPriority="high"
						decoding="async"
						className="lw-sky absolute inset-0 -z-10 size-full object-cover object-[64%_70%]"
					/>
					<div className="mx-auto grid max-w-app gap-y-12 px-app-gutter pt-[clamp(2.5rem,1rem+5vw,6rem)] lg:min-h-[min(86svh,54rem)] lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-x-[clamp(4rem,14vw,16rem)]">
						<div className="lg:pb-24">
							<AppBar app={app} />
							<h1 className="lw-hero-h1 mt-5 max-w-[11ch] text-balance font-app-display sm:mt-8">
								{app.intent}
							</h1>
							<p className="mt-6 max-w-[31rem] text-pretty text-app-lead">
								Liftwind checks the National Weather Service forecast for where
								you stand against your drone's limits, then gives one verdict
								for this hour and the next 6.
							</p>
							<StoreButton app={app} theme={sky} className="mt-8" />
							<ul
								aria-label="What every hour is checked for"
								className="lw-readout mt-10 flex max-w-[34rem] flex-wrap gap-2"
							>
								{checks.map((check) => (
									<li key={check}>{check}</li>
								))}
							</ul>
						</div>
						<div className="mx-auto w-[min(68vw,17rem)] self-end lg:mx-0">
							<PhoneFrame
								shot={heroShot(app)}
								alt="Liftwind at a field: Fly from now to 14:00, with wind 6.8 mph and gusts 11.2 mph"
								theme={sky}
								priority
								island
								className="lw-hero-phone"
							/>
						</div>
					</div>
				</section>

				<Section
					theme={night}
					title="Set the gust limit, watch the hours change"
					intro="These six hours are a sample afternoon, not a live forecast. Drag the gust limit. A check fails when the value is past your limit. A wind value within 10% of its limit is Caution."
					className="bg-app-bg"
				>
					<GustHours />
				</Section>

				<Section theme={theme} title="How it works" className="pb-0">
					<ol className="lw-path grid gap-x-app-gap gap-y-app-stack md:grid-cols-3">
						{steps.map((step, i) => (
							<li ref={reveal} key={step.title} className="flex flex-col">
								<p aria-hidden="true" className="lw-waypoint">
									<span>{String(i + 1).padStart(2, "0")}</span>
								</p>
								<div className="flex-1 pt-6 pb-8">
									<h3 className="font-app-display text-app-heading font-bold">
										<span className="sr-only">Step {i + 1}: </span>
										{step.title}
									</h3>
									<p className="mt-2 max-w-[26rem] text-app-body text-app-muted">
										{step.body}
									</p>
								</div>
								<div className="lw-shot max-h-[24rem] overflow-hidden rounded-t-app-lg px-6 pt-8 md:max-h-[27rem] lg:px-8 lg:pt-10">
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
					title="The verdict for this hour stays free"
					intro="Pro adds the hours after that, more saved spots, a flyable alert and widgets."
				>
					<div className="grid items-start gap-app-stack lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
						<div>
							<PlanComparison rows={matrix} theme={theme} />
							<div className="mt-8 max-w-app-text space-y-4 text-app-body text-app-muted">
								<p>
									The free version shows ads. Any purchase removes them. Remove
									Ads is a one-time purchase and leaves Pro features locked.
								</p>
								<p>
									The forecast covers the United States and its territories. Kp
									comes from NOAA SWPC. Outside coverage, the app still shows Kp
									and daylight and says the forecast is not available.
								</p>
								<p>
									Liftwind is a planning aid. Check your aircraft, your airspace
									and the conditions on site before you fly.
								</p>
							</div>
						</div>
						<figure className="mx-auto lg:mx-0 lg:justify-self-end">
							<PhoneFrame
								shot={spotsShot}
								alt="Liftwind saved spots with today's best window for each place"
								theme={theme}
							/>
							<figcaption className="mt-4 max-w-[17.5rem] text-app-small text-app-muted">
								One saved spot is free. Pro adds unlimited spots.
							</figcaption>
						</figure>
					</div>
				</Section>

				<PriceTable app={app} theme={theme} className="bg-app-surface" />
				<Support app={app} theme={theme} />
			</main>
			<Footer app={app} theme={theme} />
		</Page>
	);
}
