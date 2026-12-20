import {
	Footer,
	Page,
	PlanComparison,
	PriceTable,
	Section,
	Support,
	TopBar,
} from "../shared";
import { reveal } from "../shared/motion";
import { Hero, SleepAge } from "./Hero";
import { Night } from "./Night";
import { NightMessages } from "./NightMessages";
import { TagDemo } from "./TagDemo";
import { app, theme } from "./theme";

const features = [
	{ label: "Every night and your sleep score", free: true },
	{ label: "Deep sleep trends", free: true },
	{ label: "Tags and comparisons", free: true },
	{ label: "Sounds and sleep timer", free: true },
	{ label: "Apple Watch app and widgets", free: true },
	{ label: "Write and test messages", free: true },
	{ label: "Play messages overnight", free: false },
	{ label: "Sleep age", free: false },
	{ label: "Experiments", free: false },
	{
		label: "Extra trends, including REM and heart rate",
		free: false,
	},
	{ label: "Remove ads", free: false },
];

const [, finding, , trends, , sounds] = app.screenshots;
const gallery = [
	{
		title: "Set tonight before you sleep",
		body: "Wear your watch to bed. Set a timer for pink noise. Start a session when you are ready to sleep.",
		shots: [[sounds, "Pink noise with a 30-minute timer"]],
	},
	{
		title: "See what late coffee costs you",
		body: "Tag the evenings you had coffee late. DeepWave sets those nights against the rest and tells you the difference in minutes of deep sleep.",
		shots: [
			[finding, "20 minutes less deep sleep on nights with late caffeine"],
			[trends, "Deep sleep trends by night"],
		],
	},
] as const;

export function DeepWavePage() {
	return (
		<Page theme={theme}>
			<TopBar app={app} theme={theme} />
			<main id="main">
				<Hero />
				<SleepAge />
				<Night />
				<NightMessages />
				<ol className="mx-auto max-w-app px-app-gutter">
					{gallery.map(({ title, body, shots }) => (
						<li
							ref={reveal}
							key={title}
							className="grid items-center gap-8 border-t border-app-line py-14 md:grid-cols-2 md:gap-16 md:py-20 md:even:[&>div:first-child]:order-last"
						>
							<div className="max-w-md">
								<h2 className="font-app-display text-balance text-app-title font-medium">
									{title}
								</h2>
								<p className="mt-4 text-pretty text-app-lead text-app-muted">
									{body}
								</p>
							</div>
							<div
								className={
									shots.length === 1
										? "sm:max-w-xs"
										: "app-shots grid grid-cols-2 items-start gap-4 sm:max-w-lg sm:gap-6"
								}
							>
								{shots.map(([shot, alt]) => (
									<a
										key={shot.src}
										href={shot.src}
										className="rounded-[12%/7%] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-app-accent even:mt-8"
									>
										<img
											src={shot.src}
											width={shot.width}
											height={shot.height}
											alt={alt}
											loading="lazy"
											className="dw-shot w-full"
										/>
									</a>
								))}
							</div>
						</li>
					))}
				</ol>
				<TagDemo />
				<Section
					id="features"
					theme={theme}
					title="Free and Pro"
					className="bg-app-surface"
					intro="Your sleep data stays on your device. Sign in to sync sound settings across devices."
				>
					<PlanComparison rows={features} theme={theme} />
					<p className="mt-8 text-app-small text-app-muted">
						DeepWave gives wellness estimates. It does not diagnose or treat
						conditions.
					</p>
					<div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-app-small text-app-muted underline underline-offset-4">
						<a href="https://doi.org/10.1038/s41598-017-03171-4">
							Sleep regularity (Phillips, 2017)
						</a>
						<a href="https://doi.org/10.1016/S2213-2600(19)30057-8">
							Sleep age (Boulos, 2019)
						</a>
						<a href="https://doi.org/10.1037/bul0000223">
							Night messages (Hu, 2020)
						</a>
					</div>
				</Section>
				<PriceTable
					app={app}
					theme={theme}
					intro="Subscriptions renew until you cancel."
				/>
				<Support app={app} theme={theme} className="bg-app-surface" />
			</main>
			<Footer app={app} theme={theme} />
		</Page>
	);
}
