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
import { app, theme } from "./theme";
import { WindDial } from "./WindDial";

const [mapShot, standShot, bestShot] = app.screenshots;

const steps = [
	{
		title: "Pin the stands you hunt",
		body: "Tap the map to save a stand or blind. The pin shows today's verdict in its color.",
		shot: mapShot,
		alt: "Windhold map with two stands, one Good and one Bad, and their scent cones",
	},
	{
		title: "Set your approach and the deer side",
		body: "Open the stand and set the way you walk in and the side the deer come from. Both are bearings you can change.",
		shot: standShot,
		alt: "Windhold stand screen with walk-in, deer side and the hour by hour verdict",
	},
	{
		title: "Read the call before you leave",
		body: "Check the hour by hour verdict, then let Pro rank every stand for this morning's sit.",
		shot: bestShot,
		alt: "Windhold ranking stands for a morning or evening sit",
	},
];

const matrix: { label: string; detail?: string; free: boolean }[] = [
	{ label: "Up to 2 stands", free: true },
	{ label: "Today's wind, the scent cone and the verdict", free: true },
	{ label: "Hour by hour verdict for today", free: true },
	{ label: "Walk-in and deer bearings, with notes", free: true },
	{ label: "Unlimited stands", free: false },
	{ label: "The 7-day forecast and the best stand for each sit", free: false },
	{
		label: "Thermal shift estimate from the slope",
		detail: "Wind above about 8 mph overpowers the thermal.",
		free: false,
	},
	{ label: "An alert the evening before", free: false },
];

export function WindholdPage() {
	return (
		<Page theme={theme} className="wh-page">
			<TopBar app={app} theme={theme} />
			<main id="main">
				<section className="overflow-x-clip">
					<div className="mx-auto grid max-w-app items-center gap-x-app-gap gap-y-10 px-app-gutter pt-[clamp(2rem,1rem+3vw,3.5rem)] pb-[clamp(3rem,1.5rem+4vw,4.5rem)] lg:grid-cols-2">
						<div>
							<AppBar app={app} />
							<h1 className="wh-hero-h1 mt-3 max-w-[18ch] text-balance font-app-display font-extrabold sm:mt-6">
								{app.intent}
							</h1>
							<p className="mt-5 max-w-[34rem] text-pretty text-app-lead text-app-muted">
								Windhold draws the scent cone for every stand you pin and reads
								the wind for your next morning or evening sit.
							</p>
							<StoreButton app={app} theme={theme} className="mt-7" />
						</div>
						<div className="wh-field relative mx-auto grid aspect-square w-full max-w-xl place-items-center overflow-hidden rounded-[1.6rem]">
							<div className="relative w-[42%] -rotate-3">
								<PhoneFrame
									shot={heroShot(app)}
									alt="Windhold morning sit: Cedar ridge Good and Creek bend Bad, with scent cones on the map"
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
					title="Turn the wind, watch the verdict flip"
					intro="The deer side is north and the walk-in is south. Drag the handle where you want the scent to go, or move the sliders. This sample uses the same cone rules as the app. It is not today's forecast."
					className="bg-app-surface"
				>
					<WindDial />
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
					title="Two stands stay free"
					intro="Pro adds more stands, the week ahead, the thermal estimate and the evening alert."
				>
					<PlanComparison rows={matrix} theme={theme} />
					<p className="mt-8 max-w-app-text text-app-body text-app-muted">
						The free version shows a banner ad on the Stand screen. The cone is
						an estimate from the forecast wind. Check the wind at the stand
						before you sit.
					</p>
				</Section>

				<PriceTable app={app} theme={theme} className="bg-app-surface" />
				<Support app={app} theme={theme} />
			</main>
			<Footer app={app} theme={theme} />
		</Page>
	);
}
