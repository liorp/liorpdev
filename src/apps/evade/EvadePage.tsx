import {
	Footer,
	Page,
	PriceTable,
	Reveal,
	Section,
	Support,
	TopBar,
} from "../shared";
import { Hero } from "./Hero";
import { SpeedLanes } from "./Shapes";
import { app, bone, signal, theme } from "./theme";

const [play, tutorial, playLater] = app.screenshots;
const moves = [
	{
		shot: tutorial,
		alt: "The tutorial shows a circle, a diamond and a triangle.",
		title: "Finger down to live",
		body: "Drag to steer. Lift your finger and the run ends.",
	},
	{
		shot: play,
		alt: "The green dot dodges a hexagon on the way to a 3x booster.",
		title: "Catch a 3x booster",
		body: "You get triple points for five seconds.",
	},
	{
		shot: playLater,
		alt: "Stars close in on the green dot above a red pickup.",
		title: "Slip the next gap",
		body: "Watch for stars after 20 seconds. They move faster than diamonds.",
	},
];

export function EvadePage() {
	return (
		<Page theme={theme}>
			<TopBar
				app={app}
				theme={theme}
				links={[
					{ href: "#features", label: "How to play" },
					{ href: "#price", label: "Price" },
					{ href: "#support", label: "Support" },
				]}
			/>
			<main id="main">
				<Hero />
				<Section
					id="features"
					theme={signal}
					title="How to play"
					className="ev-signal"
				>
					<ol className="ev-moves">
						{moves.map(({ shot, alt, title, body }, i) => (
							<li key={title}>
								<Reveal delay={i * 70}>
									<img
										src={shot.src}
										width={shot.width}
										height={shot.height}
										loading="lazy"
										alt={alt}
									/>
									<h3 className="mt-8 font-app-display text-3xl font-bold">
										{title}
									</h3>
									<p className="mt-2 text-pretty text-app-body">{body}</p>
								</Reveal>
							</li>
						))}
					</ol>
				</Section>
				<Section
					theme={theme}
					innerClassName="grid gap-app-stack md:grid-cols-[2fr_3fr] md:items-center"
				>
					<div>
						<h2 className="font-app-display text-app-title font-bold">
							Outrun the stars
						</h2>
						<p className="mt-4 max-w-sm text-pretty text-app-lead text-app-muted">
							Earn a diamond for every 100 points in the app. Spend diamonds on
							new colors and trails.
						</p>
						<a
							href="#play"
							className="mt-6 inline-flex min-h-12 items-center bg-app-accent px-7 text-app-body font-bold text-app-on-accent hover:underline"
						>
							Play again
						</a>
					</div>
					<SpeedLanes />
				</Section>
				<PriceTable app={app} theme={signal} className="ev-signal ev-price" />
				<Support app={app} theme={bone} className="text-pretty" />
			</main>
			<Footer app={app} theme={theme} />
		</Page>
	);
}
