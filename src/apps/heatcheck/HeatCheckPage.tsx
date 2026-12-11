import { CheckIcon } from "@radix-ui/react-icons";
import { useEffect, useRef, useState } from "react";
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
import {
	classify,
	type GuidelineTableID,
	severityFill,
	tableById,
} from "./tables";
import { app, categoryTheme, theme } from "./theme";

// public/heatcheck/s1.jpg to s4.jpg: this hour, the next 24 hours, the practice log, the table picker.
const [nowShot, hourlyShot, logShot, tableShot] = app.screenshots;

// Wording from the app's own support text and store listing.
const steps = [
	{
		title: "Pick your heat table",
		body: "On first launch, choose the Korey Stringer Institute regional table, Category 1, 2 or 3, or the American College of Sports Medicine national table. You can change it in Settings.",
		shot: tableShot,
		alt: "The first screen of HeatCheck, listing the KSI and ACSM heat tables to pick from",
	},
	{
		title: "Read this hour",
		body: "Allow location, or search for your school or field. The card shows this hour’s WBGT, the category and the activity guidance from your table.",
		shot: nowShot,
		alt: "HeatCheck showing 91°F, Red, KSI Cat 3 for a practice field, with the table’s guidance",
	},
	{
		title: "See the next 24 hours",
		body: "The next 24 hours are listed below the card, hour by hour. Tap an hour to see its guidance.",
		shot: hourlyShot,
		alt: "HeatCheck listing the WBGT forecast and category for each of the next 24 hours",
	},
];

// Free and Pro, from the store description.
const matrix: { feature: string; detail?: string; free: boolean }[] = [
	{ feature: "The WBGT for this hour, in large type", free: true },
	{
		feature: "The category and the activity guidance from the table you chose",
		free: true,
	},
	{
		feature: "The next 24 hours, hour by hour",
		detail: "Tap an hour for its guidance.",
		free: true,
	},
	{
		feature: "KSI and ACSM tables",
		detail:
			"Every threshold comes from the published table. The app shows the source for each one.",
		free: true,
	},
	{
		feature: "Saved places for every field and venue you coach at",
		free: false,
	},
	{
		feature: "A practice log with time, WBGT, category and a note",
		detail: "Log the forecast or your own meter reading.",
		free: false,
	},
	{ feature: "PDF and CSV export of the log", free: false },
	{
		feature:
			"A notification before the forecast rises into the category you choose",
		free: false,
	},
];

const startTenths = 810;

function Included({ yes, tier }: { yes: boolean; tier: string }) {
	return yes ? (
		<>
			<CheckIcon aria-hidden="true" className="mx-auto size-6" />
			<span className="sr-only">Included in {tier}</span>
		</>
	) : (
		<span className="sr-only">Not in {tier}</span>
	);
}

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
	const severity = classify(table, tenths / 10).severity;

	// The top bar and the browser chrome wear the category colour while the hero is under them.
	const heroRef = useRef<HTMLElement>(null);
	const [overHero, setOverHero] = useState(true);
	useEffect(() => {
		const hero = heroRef.current;
		if (!hero) return;
		const observer = new IntersectionObserver(
			([entry]) => setOverHero(entry.isIntersecting),
			{ rootMargin: "-64px 0px 0px 0px" },
		);
		observer.observe(hero);
		return () => observer.disconnect();
	}, []);
	useEffect(() => {
		document
			.querySelector('meta[name="theme-color"]')
			?.setAttribute(
				"content",
				overHero ? severityFill[severity] : theme.palette.bg,
			);
	}, [overHero, severity]);

	return (
		<Page theme={theme} className="hc-page">
			<TopBar
				app={app}
				theme={overHero ? categoryTheme(severity) : theme}
				className="bg-app-bg transition-colors duration-300 motion-reduce:transition-none"
			/>

			<main id="main">
				<Hero
					table={table}
					tenths={tenths}
					onTable={setTableId}
					onTenths={setTenths}
					heroRef={heroRef}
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
							<table className="hc-matrix w-full border-b border-app-line text-left">
								<thead>
									<tr className="font-app-display text-app-body">
										<th scope="col" className="font-bold">
											Feature
										</th>
										<th scope="col" className="w-16 text-center font-bold">
											Free
										</th>
										<th scope="col" className="w-16 text-center font-bold">
											Pro
										</th>
									</tr>
								</thead>
								<tbody>
									{matrix.map((row) => (
										<tr key={row.feature}>
											<th scope="row" className="pr-4 font-normal">
												<span className="font-semibold">{row.feature}</span>
												{row.detail && (
													<span className="mt-1 block text-app-small text-app-muted">
														{row.detail}
													</span>
												)}
											</th>
											<td>
												<Included yes={row.free} tier="the free app" />
											</td>
											<td>
												<Included yes tier="Pro" />
											</td>
										</tr>
									))}
								</tbody>
							</table>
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

				<PriceTable
					app={app}
					theme={theme}
					intro="Buy Pro once, or subscribe by month or year."
					className="bg-app-surface"
				/>

				<Support app={app} theme={theme} />
			</main>

			<Footer app={app} theme={theme} />
		</Page>
	);
}
