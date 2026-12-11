import {
	Footer,
	Page,
	PhoneFrame,
	PriceTable,
	Section,
	Support,
	TopBar,
} from "../shared";
import { Hero } from "./Hero";
import { app, theme } from "./theme";

// public/deepwave/s1.jpg to s4.jpg, once the app's screenshots exist: last night, the score, sleep age, compare.
const [nightShot, scoreShot, , compareShot] = app.screenshots;

// Wording from the app's support text and store listing.
const steps = [
	{
		title: "Wear your watch to bed",
		body: "DeepWave reads the sleep your watch or tracker saved in Apple Health on iPhone and iPad, or in Health Connect on Android. It needs a tracker that records sleep stages, such as an Apple Watch.",
		shot: nightShot,
		alt: "DeepWave showing last night's deep sleep beside your usual",
	},
	{
		title: "Tag your evening",
		body: "One tap on the Sleep tab: late caffeine, alcohol, exercise, a late meal, or a tag you add yourself.",
		shot: scoreShot,
		alt: "DeepWave showing the sleep score and its three parts",
	},
	{
		title: "See what differs",
		body: "Compare shows your deep sleep on nights with a tag beside nights without it. A tag needs 5 nights with it and 5 without before the app shows a result.",
		shot: compareShot,
		alt: "DeepWave comparing nights with a tag to nights without it",
	},
];

// Free and Pro, from the store description and the support text.
const features: {
	name: string;
	body: string;
	source?: string;
	pro?: boolean;
}[] = [
	{
		name: "Deep sleep",
		body: "Deep, core and REM minutes for every night, beside your own usual, with trends over 14, 30 and 90 nights. Every night is free to see.",
	},
	{
		name: "Sleep score",
		body: "One number from 0 to 100 over your last 14 nights: regularity, duration and continuity.",
		source:
			"Based on Phillips 2017, Windred 2024, Hirshkowitz 2015 and Ohayon 2017.",
	},
	{
		name: "Sleep age",
		body: "The age at which healthy sleepers in sleep labs are awake for the same share of the night as you.",
		source: "Based on Boulos 2019 and Mitterling 2015.",
		pro: true,
	},
	{
		name: "Tags and comparisons",
		body: "Tag an evening in one tap and see your deep sleep on nights with the tag beside nights without it. Pro adds experiments, where the app picks the nights at random.",
	},
	{
		name: "Night messages",
		body: "Your own words, played quietly while you sleep. Write up to 5 messages or record them in your own voice, and choose deep sleep, dreams (REM), or both. Messages stop when the phone is moved or unlocked.",
		source: "Based on Hu 2020 and Konkoly 2021.",
		pro: true,
	},
	{
		name: "Sounds",
		body: "Pink, white and brown noise with a volume control and a sleep timer. It keeps playing with the screen off.",
	},
	{
		name: "Watch and widgets",
		body: "An Apple Watch app and a Wear OS app with last night's deep sleep and score, and widgets for the home screen.",
	},
	{
		name: "More measures",
		body: "Trends and comparisons for REM, core sleep, time asleep, time awake, heart rate, heart rate variability, breathing rate and wrist temperature.",
		pro: true,
	},
];

export function DeepWavePage() {
	return (
		<Page theme={theme}>
			<TopBar app={app} theme={theme} className="bg-app-bg" />

			<main id="main">
				<Hero />

				<Section theme={theme} title="How it works">
					<ol className="grid gap-x-app-gap gap-y-app-stack md:grid-cols-3">
						{steps.map((step, i) => (
							<li key={step.title} className="flex flex-col">
								<div className="flex-1 pb-8">
									<p
										aria-hidden="true"
										className="grid size-10 place-items-center rounded-full bg-app-accent font-app-display text-app-body font-bold text-app-on-accent"
									>
										{i + 1}
									</p>
									<h3 className="mt-5 font-app-display text-app-heading font-semibold">
										<span className="sr-only">Step {i + 1}: </span>
										{step.title}
									</h3>
									<p className="mt-2 max-w-[26rem] text-app-body text-app-muted">
										{step.body}
									</p>
								</div>
								{step.shot && (
									<div className="max-h-[24rem] overflow-hidden rounded-t-app-lg bg-app-surface px-6 pt-8 md:max-h-[27rem] lg:px-8 lg:pt-10">
										<PhoneFrame
											shot={step.shot}
											alt={step.alt}
											theme={theme}
											className="mx-auto max-w-[16.5rem] lg:max-w-[18rem]"
										/>
									</div>
								)}
							</li>
						))}
					</ol>
				</Section>

				<Section
					id="features"
					theme={theme}
					title="Free and Pro"
					intro="Free features have no time limit. DeepWave Pro adds sleep age, night messages, experiments and more measures."
					className="bg-app-surface"
				>
					<dl className="dw-rows max-w-[56rem] border-b border-app-line">
						{features.map((f) => (
							<div
								key={f.name}
								className="grid gap-x-8 gap-y-2 py-6 sm:grid-cols-[13rem_minmax(0,1fr)_auto]"
							>
								<dt className="font-app-display text-app-heading font-semibold">
									{f.name}
								</dt>
								<dd className="max-w-app-text text-app-body">
									{f.body}
									{f.source && (
										<span className="mt-1 block text-app-small text-app-muted">
											{f.source}
										</span>
									)}
								</dd>
								<dd className="sm:text-right">
									<span
										className={
											f.pro
												? "rounded-full bg-app-accent px-3 py-1 text-app-small font-semibold text-app-on-accent"
												: "rounded-full border border-app-line px-3 py-1 text-app-small font-semibold"
										}
									>
										{f.pro ? "Pro" : "Free"}
									</span>
								</dd>
							</div>
						))}
					</dl>
					<div className="mt-8 max-w-app-text space-y-4 text-app-body text-app-muted">
						<p>
							Your sleep and heart data stay on your device. DeepWave has no
							account and no server, and it sends no health data to ads or
							analytics.
						</p>
						<p>
							The free version shows a banner ad on the Compare and Settings
							screens. The Sleep, Trends and Sounds screens have no ads. Every
							purchase removes ads.
						</p>
						<p>
							The sleep score and sleep age are estimates. Settings lists every
							paper with a link, under Sources.
						</p>
					</div>
				</Section>

				<PriceTable
					app={app}
					theme={theme}
					intro="Subscribe by year or by month. Pro Yearly starts with a 7-day free trial for new subscribers."
				/>

				<Support app={app} theme={theme} className="bg-app-surface" />
			</main>

			<Footer app={app} theme={theme} />
		</Page>
	);
}
