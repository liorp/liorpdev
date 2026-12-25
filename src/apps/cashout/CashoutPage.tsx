import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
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
import { track } from "../shared/analytics";
import { reveal } from "../shared/motion";
import { ToolSection } from "../shared/ToolSection";
import { ShiftCheck } from "./ShiftCheck";
import ToolControls from "./ToolControls";
import { app, felt, paper } from "./theme";

// public/cashout/s1.jpg to s4.jpg: shifts and totals, Insights, the Log Shift sheet, calendar.
const [totalsShot, insightsShot, logShot, calendarShot] = app.screenshots;
const heroAlt =
	"Cashout's Shifts screen for the week of Dec 13 to Dec 19, 2026: earned $936.27, $23.70 per hour, 39.5 hours, tips kept $810.00";

// How it works. The wording is the store listing's and the app's support text.
const steps = [
	{
		title: "Log your tip-out",
		body: "Your job and usual hours fill in for you. Type your tips and tap Save.",
		shot: logShot,
		alt: "The Log Shift screen: Harbor Grill, 7.5 hours, cash tips 64, card tips 187.40 and tip-out 25",
	},
	{
		title: "Hourly rate after tip-out",
		body: "Check wages and tips by week, month or year. Your hourly rate includes both.",
		shot: totalsShot,
		alt: heroAlt,
	},
	{
		title: "Friday versus Saturday",
		body: "The calendar shows what you earned each day. Tap any shift to edit or delete it.",
		shot: calendarShot,
		alt: "The calendar for December 2026, with the amount earned on each day worked",
	},
];

const features = [
	{ label: "Shift log for multiple jobs", free: true },
	{ label: "Weekly, monthly and yearly totals", free: true },
	{ label: "Hourly rate with wages and tips", free: true },
	{ label: "Calendar of daily earnings", free: true },
	{ label: "Backup and restore", free: true },
	{ label: "Best day by hourly rate", free: false },
	{ label: "Weekly and monthly trends and income goals", free: false },
	{ label: "CSV export for a year of shifts", free: false },
	{
		label: "Quick entry",
		detail:
			"Describe a shift in one sentence on iPhones with Apple Intelligence.",
		free: false,
	},
	{ label: "Ad removal", free: false },
];

const ink = "text-[var(--tl-ink)]";

/** A sheet of check paper lying on the counter, torn off along its lower edge. */
function Sheet({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div
			{...themed(
				paper,
				cn("tl-sheet mx-auto w-[calc(100%-1rem)] max-w-[76rem]", className),
			)}
		>
			<div aria-hidden="true" className="tl-sheet-shadow" />
			{children}
			<div aria-hidden="true" className="tl-torn" />
		</div>
	);
}

export function CashoutPage() {
	return (
		<Page theme={felt} className="tl-page">
			{/* 1. Top bar */}
			<TopBar app={app} theme={felt} />

			<main id="main">
				{/* 2. Hero: the last tips of the shift. */}
				<Sheet className="mt-2 lg:mt-4">
					<Section
						theme={paper}
						className="overflow-x-clip pt-5 sm:pt-[clamp(2rem,1rem+3vw,3.5rem)] pb-[clamp(2.5rem,1rem+4vw,3.5rem)]"
					>
						<div className="grid items-center gap-x-12 gap-y-5 sm:gap-y-10 lg:grid-cols-2">
							<div>
								<AppBar app={app} className={ink} />
								<h1
									className={cn(
										"mt-3 text-balance font-app-display text-app-hero font-bold sm:mt-6",
										ink,
									)}
								>
									{app.intent}
								</h1>
								<p className="mt-5 max-w-app-text text-pretty text-app-lead text-app-muted">
									{app.answer}
								</p>
								<StoreButton app={app} theme={paper} className="mt-5 sm:mt-7" />
							</div>
							<div className="tl-feed relative mx-auto grid aspect-square w-full max-w-xl place-items-center overflow-hidden rounded-[1.6rem]">
								<img
									className="absolute inset-0 h-full w-full object-cover"
									src="/cashout/shift.webp"
									width={700}
									height={700}
									alt=""
									fetchPriority="high"
									decoding="sync"
								/>
								<div className="relative w-[39%] -rotate-6">
									<PhoneFrame
										shot={heroShot(app)}
										alt={heroAlt}
										theme={paper}
										island
										bezel="#06150e"
										className="tl-phone"
									/>
								</div>
							</div>
						</div>
					</Section>
				</Sheet>

				{/* The check you fill in, below the fold. */}
				<Section
					theme={felt}
					title="Work out one shift"
					intro="Type your hours, wage and tips. The check shows what the shift paid per hour."
				>
					<Sheet className="w-full">
						<div className="bg-app-bg px-[clamp(1rem,0.25rem+3vw,2.5rem)] py-[clamp(1rem,0.25rem+3vw,2.5rem)] text-app-text">
							<ShiftCheck />
							<p className="mt-5 text-pretty text-app-small text-app-muted">
								Cashout does not give tax advice.
							</p>
						</div>
					</Sheet>
				</Section>

				{/* The free spreadsheet. Built by app-machine/distribution/assets/build_tip_log.py. */}
				<Section
					id="spreadsheet"
					theme={felt}
					title="Free 2027 tip log spreadsheet"
					intro="Enter your hours, wage, cash tips, card tips and tip-out. The sheet works out your hourly rate and totals each month. It opens in Excel and Google Sheets."
				>
					<a
						href="/cashout/cashout-2027-tip-log.xlsx"
						download
						onClick={() => track("tip_log_download", { app: app.slug })}
						className="inline-flex min-h-12 items-center rounded-full bg-app-accent px-6 font-semibold text-app-on-accent outline-offset-4 focus-visible:outline-2 focus-visible:outline-app-accent"
					>
						Download the spreadsheet
					</a>
					<p className="mt-4 text-pretty text-app-small text-app-muted">
						Three sample shifts show the math. Replace them with your own. This
						is not tax advice.
					</p>
				</Section>

				{/* 3. How it works: the phones lie on the counter. */}
				<Section id="how" theme={felt} title="How it works">
					<ol className="grid gap-app-stack md:grid-cols-3">
						{steps.map((step, i) => (
							<li
								ref={reveal}
								key={step.title}
								className={cn(
									"grid grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)] items-center gap-5 md:flex md:flex-col md:items-start md:gap-7",
									i === 1 && "md:pt-12",
									i === 2 && "md:pt-24",
								)}
							>
								<PhoneFrame
									shot={step.shot}
									alt={step.alt}
									theme={felt}
									bezel="#06150e"
									className="md:max-w-[17rem]"
								/>
								<div>
									<h3 className="font-app-display text-app-heading font-semibold">
										<span className="text-app-accent">{i + 1}.</span>{" "}
										{step.title}
									</h3>
									<p className="mt-2 max-w-[36ch] text-pretty text-app-body text-app-muted">
										{step.body}
									</p>
								</div>
							</li>
						))}
					</ol>
				</Section>

				<Sheet className="mb-app-section">
					<Section
						id="features"
						theme={paper}
						title={<span className={ink}>Free and Pro</span>}
					>
						<div className="grid items-start gap-app-stack lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
							<div>
								<PlanComparison rows={features} theme={paper} />
								<p className="mt-6 max-w-app-text text-app-small text-app-muted">
									Watch an ad for 24 hours of Insights. Other rewards include
									one use of Quick entry, goals or CSV export.
								</p>
							</div>
							<PhoneFrame
								shot={insightsShot}
								alt="The Insights screen in Cashout Pro: weekly and monthly goals, best day of the week by hourly rate, and a weekly trend chart"
								theme={paper}
								className="mx-auto lg:mr-0"
							/>
						</div>

						<div className="mt-app-section grid gap-x-12 gap-y-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
							<h3
								className={cn(
									"text-balance font-app-display text-app-title font-bold",
									ink,
								)}
							>
								Cashout works without an account.
							</h3>
							<p className="max-w-app-text text-pretty text-app-body text-app-muted">
								Sign in to sync shifts and jobs across devices. Export a backup
								file from Settings. Import a backup to add shifts without
								deleting existing entries.
							</p>
						</div>
					</Section>

					<ToolSection app={app} theme={paper}>
						<ToolControls />
					</ToolSection>
					{/* 5. Price and 6. Support, each below a perforation. */}
					<PriceTable
						app={app}
						theme={paper}
						title={<span className={ink}>Price</span>}
						className="border-t-2 border-dashed border-app-line"
					/>
					<Support
						app={app}
						theme={paper}
						title={<span className={ink}>Support</span>}
						className="border-t-2 border-dashed border-app-line [&_li]:text-pretty [&_p]:text-pretty"
					/>
				</Sheet>
			</main>

			{/* 7. Footer */}
			<Footer app={app} theme={felt} />
		</Page>
	);
}
