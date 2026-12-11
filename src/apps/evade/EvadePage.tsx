import { useEffect } from "react";
import {
	Footer,
	Page,
	PhoneFrame,
	plain,
	priceRows,
	Section,
	type Step,
	StoreButton,
	Support,
	TopBar,
} from "../shared";
import { SHAPES } from "./game";
import { Hero } from "./Hero";
import { PlayerIcon, ShapeIcon, SpeedLanes } from "./Shapes";
import { app, bone, signal, theme } from "./theme";

// public/evade/s1.jpg to s4.jpg: a run, the tutorial, a later run, the menu.
const [play, tutorial, playLater] = app.screenshots;

// The wording is the app's own "How to play" text (app.support) and its store listing.
const steps: Step[] = [
	{
		title: "Hold and drag",
		body: "Touch anywhere and keep holding. Drag to move your player. Lifting your finger ends the run.",
		shot: tutorial,
	},
	{
		title: "Dodge the shapes",
		body: "Shapes chase you briefly, then fly straight off the screen. Each one you outlast scores points.",
		shot: play,
	},
	{
		title: "Collect boosters",
		body: "Collect shields, bonus points and score multipliers. Avoid debuffs, which make you bigger.",
		shot: playLater,
	},
];

// The "Features" list in the store description. Evade has no Pro tier: all of it is free.
const features = (
	app.description
		.find((section) => section.title === "Features")
		?.blocks.flatMap((block) => (block.type === "list" ? block.items : [])) ??
	[]
).map(plain);

const heading = "text-balance font-app-display text-app-title font-bold";

export function EvadePage() {
	// The sections mount after the browser has handled the URL, so a link to /evade/#support
	// would stay at the top. Go to the section once it exists.
	useEffect(() => {
		const id = window.location.hash.slice(1);
		if (id) document.getElementById(id)?.scrollIntoView({ behavior: "auto" });
	}, []);

	return (
		<Page theme={theme}>
			{/* 1. Top bar */}
			<TopBar app={app} theme={theme} />

			<main id="main">
				{/* 2. Hero: the field, with a playable run */}
				<Hero />

				{/* 3. How it works */}
				<Section id="how" theme={theme} title="How it works">
					{/* Same data as the shared <Steps>. On a phone each step is a row, so three tall
					    screenshots do not push the rest of the page three screens down. */}
					<ol className="grid gap-app-stack md:grid-cols-3">
						{steps.map((step, i) => (
							<li
								key={step.title}
								className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-5 md:flex md:flex-col md:items-start"
							>
								{step.shot && (
									<PhoneFrame
										shot={step.shot}
										alt={`${step.title}, shown in the app`}
										theme={theme}
									/>
								)}
								<div>
									<p className="text-app-label font-medium text-app-muted">
										Step {i + 1}
									</p>
									<h3 className="mt-1 font-app-display text-app-heading font-bold">
										{step.title}
									</h3>
									<p className="mt-2 text-pretty text-app-body text-app-muted">
										{step.body}
									</p>
								</div>
							</li>
						))}
					</ol>
				</Section>

				{/* 4. Features */}
				<Section
					id="features"
					theme={theme}
					className="border-t border-app-line"
				>
					<div className="grid gap-app-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
						<header className="lg:sticky lg:top-28 lg:self-start">
							<h2 className={heading}>Features</h2>
							<p className="mt-4 max-w-[26rem] text-pretty text-app-lead text-app-muted">
								Evade is free to play. Earn diamonds through gameplay to unlock
								cosmetics.
							</p>
						</header>
						<ul className="border-b border-app-line">
							{features.map((feature, i) => {
								const shape = SHAPES[i];
								return (
									<li
										key={feature}
										className="flex items-center gap-5 border-t border-app-line py-5 text-app-lead"
									>
										{shape ? (
											<ShapeIcon shape={shape} size={28} />
										) : (
											<PlayerIcon size={28} />
										)}
										<span className="text-pretty">{feature}</span>
									</li>
								);
							})}
						</ul>
					</div>

					<div className="mt-app-section">
						<h3 className="font-app-display text-app-title font-bold">
							Six shapes, three speeds
						</h3>
						<p className="mt-4 max-w-app-text text-pretty text-app-lead text-app-muted">
							Slow shapes come first. Medium ones join after 8 seconds, and fast
							ones after 20.
						</p>
						<SpeedLanes className="mt-app-stack" />
					</div>
				</Section>

				{/* 5. Price */}
				<Section id="price" theme={signal}>
					<div className="grid gap-app-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
						<header>
							<h2 className={heading}>Price</h2>
							<p className="mt-4 max-w-[22rem] text-pretty text-app-lead text-app-muted">
								Evade is free to play. Remove Ads is a one-time purchase.
							</p>
							<StoreButton app={app} theme={signal} className="mt-8" />
						</header>
						<div>
							<dl className="border-b-2 border-app-line">
								{priceRows(app).map((row) => (
									<div
										key={row.id}
										className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 border-t-2 border-app-line py-5"
									>
										<dt className="font-app-display text-app-title font-bold">
											{row.label}
										</dt>
										<dd className="text-right font-app-display text-app-title font-bold tabular-nums">
											{row.price}
										</dd>
										<dd className="col-span-2 mt-1 text-app-body text-app-muted">
											{row.note}
										</dd>
									</div>
								))}
							</dl>
							<p className="mt-6 text-app-small text-app-muted">
								US prices. The app shows your local price before you buy.
							</p>
						</div>
					</div>
				</Section>

				{/* 6. Support */}
				<Support app={app} theme={bone} />
			</main>

			{/* 7. Footer */}
			<Footer app={app} theme={theme} />
		</Page>
	);
}
