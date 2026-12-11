/**
 * PLACEHOLDER, NOT A DESIGN. Replace this file with Evade's real page.
 *
 * It is the wiring reference for all seven pages: every shared component, in the order the
 * landing brief fixes, fed with real data from data.gen.ts. Copy the structure, then design.
 * The same thing in generic form lives in ../shared/placeholder.tsx.
 */
import { BlurFade } from "@/components/magicui/blur-fade";
import {
	type Feature,
	FeatureGrid,
	Footer,
	Page,
	PhoneFrame,
	PriceTable,
	plain,
	Section,
	type Step,
	Steps,
	StoreButton,
	Support,
	TopBar,
} from "../shared";
import { PlaceholderNotice } from "../shared/placeholder";
import { app, theme } from "./theme";

// app.screenshots are public/evade/s1.jpg to s4.jpg: play, tutorial, play, menu.
const [play, tutorial, playLater] = app.screenshots;

// How it works: three steps, each tied to a real screenshot. The wording is from the app's
// own "How to play" text (app.support) and the store listing. Write no new claims.
const steps: Step[] = [
	{
		title: "Hold and drag",
		body: "Touch anywhere and keep holding. Drag to move your player.",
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

// Features: straight from the "Features" list in the store description. Evade has no Pro
// tier, so every feature is free. Apps with Pro mark those features tier: "pro".
const features: Feature[] = (
	app.description
		.find((section) => section.title === "Features")
		?.blocks.flatMap((block) => (block.type === "list" ? block.items : [])) ??
	[]
).map((item) => ({ title: plain(item), tier: "free" }));

export function EvadePage() {
	return (
		<Page theme={theme}>
			<PlaceholderNotice app={app} theme={theme} />

			{/* 1. Top bar */}
			<TopBar app={app} theme={theme} />

			<main id="main">
				{/* 2. Hero. Not a shared component: each page builds its own around its signature interaction. */}
				<Section theme={theme}>
					<div className="grid items-center gap-app-stack md:grid-cols-[3fr_2fr]">
						<div>
							<h1 className="text-balance font-app-display text-app-hero font-bold">
								{app.pitch}
							</h1>
							<p className="mt-6 max-w-app-text text-app-lead text-app-muted">
								Evade is a fast arcade dodging game for quick runs under a
								minute.
							</p>
							<StoreButton app={app} theme={theme} className="mt-8" />
						</div>
						{/* A Magic UI component, to show the import path. Motion stays on transform and opacity. */}
						<BlurFade delay={0.1} className="mx-auto">
							<PhoneFrame
								shot={play}
								alt="An Evade run: the player circle among incoming shapes, score 576"
								theme={theme}
								priority
							/>
						</BlurFade>
					</div>
				</Section>

				{/* 3. How it works */}
				<Section id="how" theme={theme} title="How it works">
					<Steps steps={steps} theme={theme} />
				</Section>

				{/* 4. Features */}
				<Section
					id="features"
					theme={theme}
					title="Features"
					intro="Evade is free to play. Earn diamonds through gameplay to unlock cosmetics."
				>
					<FeatureGrid features={features} theme={theme} />
				</Section>

				{/* 5. Price (id="price") and 6. Support (id="support") are whole sections. */}
				<PriceTable app={app} theme={theme} />
				<Support app={app} theme={theme} />
			</main>

			{/* 7. Footer */}
			<Footer app={app} theme={theme} />
		</Page>
	);
}
