import { useState } from "react";
import {
	Answers,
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
import { ToolSection } from "../shared/ToolSection";
import { BandStrip, Dial } from "./Dial";
import ToolControls from "./ToolControls";
import { type GuidelineTableID, tableById } from "./tables";
import { app, theme } from "./theme";

// public/heatcheck/s1.jpg to s4.jpg: this hour, the next 24 hours, the practice log, the table picker.
const [nowShot, hourlyShot, logShot, tableShot] = app.screenshots;

// Wording from the app's own support text and store listing.
const steps = [
	{
		title: "Match your school’s table",
		body: "On first launch, choose the Korey Stringer Institute regional table, Category 1, 2 or 3, or the American College of Sports Medicine national table. You can change it in Settings.",
		shot: tableShot,
		alt: "The first screen of HeatCheck, listing the KSI and ACSM heat tables to pick from",
	},
	{
		title: "Heat on the field now",
		body: "Allow location, or search for your school or field. The card shows this hour’s WBGT, the category and the activity guidance from your table.",
		shot: nowShot,
		alt: "HeatCheck showing 91°F, Red, KSI Cat 3 for a practice field, with the table’s guidance",
	},
	{
		title: "4 PM beside 6 PM",
		body: "The next 24 hours are listed below the card, hour by hour. Tap an hour to see its guidance.",
		shot: hourlyShot,
		alt: "HeatCheck listing the WBGT forecast and category for each of the next 24 hours",
	},
];

// Free and Pro, from the store description.
const matrix: { label: string; detail?: string; free: boolean }[] = [
	{ label: "The WBGT for this hour, in large type", free: true },
	{
		label: "The category and the activity guidance from the table you chose",
		free: true,
	},
	{
		label: "The next 24 hours, hour by hour",
		detail: "Tap an hour for its guidance.",
		free: true,
	},
	{
		label: "KSI and ACSM tables",
		detail:
			"Every threshold comes from the published table. The app shows the source for each one.",
		free: true,
	},
	{
		label: "Saved places for every field and venue you coach at",
		free: false,
	},
	{
		label: "A practice log with time, WBGT, category and a note",
		detail: "Log the forecast or your own meter reading.",
		free: false,
	},
	{ label: "PDF and CSV export of the log", free: false },
	{
		label:
			"A notification before the forecast rises into the category you choose",
		free: false,
	},
];

const startTenths = 810;

export function HeatCheckPage() {
	// The demo opens on the table the screenshots show, on a Green reading of 81 °F. Unless the
	// visitor asked for reduced motion, the marker runs up to it from the start of the scale.
	const [tableId, setTableId] = useState<GuidelineTableID>("ksiCategory3");
	const [intro] = useState(() =>
		window.matchMedia("(prefers-reduced-motion: reduce)").matches
			? null
			: { from: 700, to: startTenths },
	);
	const [tenths, setTenths] = useState(intro ? intro.from : startTenths);
	const table = tableById(tableId);

	return (
		<Page theme={theme} className="hc-page">
			<TopBar app={app} theme={theme} className="bg-app-bg" />

			<main id="main">
				{/* The app on the field, over the KSI Category 3 bands the screenshot reads from. */}
				<section className="relative isolate overflow-x-clip">
					<div
						aria-hidden="true"
						className="hc-stripes hc-field-stripes absolute inset-x-app-gutter inset-y-0 -z-10"
					/>
					<div className="mx-auto grid max-w-app items-center gap-x-app-gap gap-y-10 px-app-gutter pt-[clamp(2rem,1rem+3vw,3.5rem)] pb-[clamp(3rem,1.5rem+4vw,4.5rem)] lg:grid-cols-12">
						<div className="lg:col-span-7">
							<p className="hidden items-center gap-3 font-semibold text-app-body sm:flex">
								{app.icon && (
									<img
										src={app.icon}
										width={40}
										height={40}
										alt=""
										className="size-10 rounded-[22%]"
									/>
								)}
								HeatCheck for iPhone
							</p>
							<h1 className="hc-hero-h1 max-w-[16ch] text-balance font-app-display font-extrabold sm:mt-6">
								{app.intent}
							</h1>
							<p className="mt-5 max-w-[34rem] text-pretty text-app-lead text-app-muted">
								{app.answer}
							</p>
							<StoreButton app={app} theme={theme} className="mt-7" />
						</div>
						<div className="relative mx-auto w-full max-w-[15.5rem] sm:max-w-[17rem] lg:col-span-5 lg:max-w-[18.5rem]">
							<div aria-hidden="true" className="hc-hero-glow absolute -z-10" />
							<PhoneFrame
								shot={heroShot(app)}
								alt="HeatCheck at Lakeside High practice field: WBGT this hour 91°F, Red, KSI Cat 3, with the table’s guidance and the next 24 hours"
								theme={theme}
								priority
								island
								className="hc-hero-phone max-w-none"
							/>
						</div>
					</div>
					<BandStrip
						table={tableById("ksiCategory3")}
						className="hc-hero-bands absolute inset-x-0 bottom-0 h-2.5"
					/>
				</section>

				<Dial
					table={table}
					tenths={tenths}
					onTable={setTableId}
					onTenths={setTenths}
					intro={intro}
				/>

				<Section theme={theme} title="How it works" className="pb-0">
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
					title="Free and Pro"
					intro="Free features have no time limit. HeatCheck Pro adds places, a practice log and alerts."
				>
					<div className="grid items-start gap-app-stack lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
						<div>
							<PlanComparison rows={matrix} theme={theme} />
							<div className="mt-8 max-w-app-text space-y-4 text-app-body text-app-muted">
								<p>
									The free version shows a banner ad on the Log and Settings
									screens. The reading screen has no ads. Every purchase removes
									ads.
								</p>
								<p>
									Works in the United States and its territories where the
									National Weather Service publishes a WBGT forecast. Works
									without an account. Your places and log stay on your iPhone.
								</p>
							</div>
						</div>
						<figure className="mx-auto lg:mx-0 lg:justify-self-end">
							<PhoneFrame
								shot={logShot}
								alt="The HeatCheck practice log: dated entries with WBGT, category, source and a note"
								theme={theme}
							/>
							<figcaption className="mt-4 max-w-[17.5rem] text-app-small text-app-muted">
								The practice log in HeatCheck Pro. Each entry keeps the reading,
								its category and your note.
							</figcaption>
						</figure>
					</div>
				</Section>

				<ToolSection app={app} theme={theme}>
					<ToolControls />
				</ToolSection>
				<PriceTable app={app} theme={theme} className="bg-app-surface" />
				<Answers app={app} theme={theme} />
				<Support app={app} theme={theme} />
			</main>

			<Footer app={app} theme={theme} />
		</Page>
	);
}
