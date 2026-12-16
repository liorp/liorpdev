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
import { app, dusk, theme } from "./theme";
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
				{/* Dark in both modes: the photo is first light, before the sit. */}
				<section
					{...themed(
						dusk,
						"wh-hero relative isolate overflow-hidden bg-app-bg text-app-text",
					)}
				>
					{/* dawn.webp: made with Gemini image generation through AGY on 2026-12-16 from a
					    written prompt (foggy field, an empty ladder stand; no people, no animals, no text). */}
					<img
						src="/windhold/dawn.webp"
						srcSet="/windhold/dawn-760.webp 760w, /windhold/dawn.webp 1344w"
						sizes="100vw"
						width={1344}
						height={756}
						alt=""
						fetchPriority="high"
						decoding="async"
						className="wh-photo absolute inset-0 -z-20 size-full object-cover object-[40%_50%] lg:object-[70%_50%]"
					/>
					<div className="mx-auto grid max-w-app gap-y-12 px-app-gutter pt-[clamp(3rem,1rem+6vw,7rem)] lg:min-h-[min(88svh,56rem)] lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-x-[clamp(4rem,16vw,18rem)]">
						<div className="self-end lg:pb-28">
							<AppBar app={app} />
							<h1 className="wh-hero-h1 mt-5 max-w-[14ch] text-balance font-app-display sm:mt-7">
								{app.intent}
							</h1>
							<p className="mt-6 max-w-[31rem] text-pretty text-app-lead">
								Windhold draws the scent cone for every stand you pin and reads
								the wind for your next morning or evening sit.
							</p>
							<StoreButton app={app} theme={dusk} className="mt-8" />
						</div>
						<div className="mx-auto w-[min(64vw,16rem)] self-end lg:mx-0">
							<PhoneFrame
								shot={heroShot(app)}
								alt="Windhold morning sit: Cedar ridge Good and Creek bend Bad, with scent cones on the map"
								theme={dusk}
								priority
								island
								className="wh-hero-phone"
							/>
						</div>
					</div>
				</section>

				<Section
					theme={theme}
					title="Turn the wind, watch the verdict flip"
					intro="The deer side is north and the walk-in is south. Drag the handle where you want the scent to go, or move the sliders. This sample uses the same cone rules as the app. It is not today's forecast."
					className="wh-topo"
				>
					<WindDial />
				</Section>

				<Section theme={theme} title="How it works">
					<ol className="grid gap-y-[clamp(3rem,2rem+4vw,6rem)]">
						{steps.map((step, i) => (
							<li
								ref={reveal}
								key={step.title}
								className="wh-step grid items-center gap-x-app-gap gap-y-8 md:grid-cols-2"
							>
								<div className="md:px-[8%]">
									<p
										aria-hidden="true"
										className="wh-num font-app-display leading-none"
									>
										{String(i + 1).padStart(2, "0")}
									</p>
									<h3 className="mt-4 font-app-display text-app-title">
										<span className="sr-only">Step {i + 1}: </span>
										{step.title}
									</h3>
									<p className="mt-4 max-w-[28rem] text-app-lead text-app-muted">
										{step.body}
									</p>
								</div>
								<div className="wh-shot max-h-[30rem] overflow-hidden rounded-t-app-lg px-8 pt-10">
									<PhoneFrame
										shot={step.shot}
										alt={step.alt}
										theme={theme}
										className="mx-auto max-w-[17rem]"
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
