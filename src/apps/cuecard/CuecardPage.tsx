import type { CSSProperties } from "react";
import {
	AppBar,
	Footer,
	HeroEnter,
	Page,
	PriceTable,
	Section,
	type Step,
	Steps,
	StoreButton,
	Support,
	TopBar,
} from "../shared";
import { ToolSection } from "../shared/ToolSection";
import { Features } from "./Features";
import { Prompter } from "./Prompter";
import { script } from "./script";
import ToolControls from "./ToolControls";
import { app, glass, paper, tally } from "./theme";

// public/cuecard/s1.jpg to s4.jpg: the prompter, voice follow, mirror with the controls, the script list.
const [prompter, , controls, library] = app.screenshots;

// How it works. The wording is the app's own "How to use it" text and the store description.
const steps: Step[] = [
	{
		title: "Drop in your draft",
		body: "Tap the compose button to write a script, or paste one in. Tap the import button to open a text, Markdown or RTF file from Files.",
		shot: library,
	},
	{
		title: "Read beside the lens",
		body: "The text scrolls beside your camera. A reading line near the top keeps your eyes close to the lens. Tap the screen to pause. Drag to go back.",
		shot: prompter,
	},
	{
		title: "Your script waits on pause",
		body: "Change the speed and text size with the buttons at the bottom. Mirror flips the text so it reads correctly in teleprompter glass.",
		shot: controls,
	},
];

export function CuecardPage() {
	return (
		<Page theme={glass} className="cue-page">
			{/* 1. Top bar */}
			<TopBar app={app} theme={glass} />

			<main id="main">
				{/* 2. Hero: the page's pitch, running in a prompter. */}
				<section className="cue-hero">
					<Prompter paragraphs={script}>
						<HeroEnter>
							<div
								className="app-hero-item"
								style={{ "--i": 0 } as CSSProperties}
							>
								<AppBar app={app} className="text-[var(--cue-ink)]" />
							</div>
							<h1
								className="app-hero-item mt-3 text-balance font-app-display text-[clamp(1.75rem,1.35rem+1.3vw,2.25rem)] leading-[1.12] font-bold sm:mt-6"
								style={{ "--i": 1 } as CSSProperties}
							>
								{app.intent}
							</h1>
							<p
								className="app-hero-item mt-3 max-w-[34rem] text-pretty text-app-body text-app-muted"
								style={{ "--i": 2 } as CSSProperties}
							>
								{app.answer}
							</p>
							<div
								className="app-hero-item"
								style={{ "--i": 3 } as CSSProperties}
							>
								<StoreButton app={app} theme={glass} className="mt-6" />
							</div>
						</HeroEnter>
					</Prompter>
				</section>

				{/* 3. How it works, on a field of tally red. The phones step down like lines of a script. */}
				<Section
					id="how"
					theme={tally}
					title="How it works"
					className="cue-on-tally"
				>
					<Steps
						steps={steps}
						theme={tally}
						className="max-md:[&>li>div:first-child]:mx-0 max-md:[&>li>div:first-child]:max-w-[13.75rem] md:[&>li:nth-child(2)]:pt-16 md:[&>li:nth-child(3)]:pt-32"
					/>
				</Section>

				{/* 4. Features */}
				<Features />

				<ToolSection app={app} theme={glass}>
					<ToolControls />
				</ToolSection>
				{/* 5. Price and 6. Support are whole shared sections. */}
				<PriceTable
					app={app}
					theme={glass}
					className="border-t border-app-line"
				/>
				<Support app={app} theme={paper} className="cue-on-paper" />
			</main>

			{/* 7. Footer */}
			<Footer app={app} theme={glass} className="border-t-0" />
		</Page>
	);
}
