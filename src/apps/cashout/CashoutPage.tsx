import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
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
	themed,
} from "../shared";
import { ToolSection } from "../shared/ToolSection";
import { ShiftCheck } from "./ShiftCheck";
import ToolControls from "./ToolControls";
import { app, felt, paper } from "./theme";

// public/cashout/s1.jpg to s4.jpg: shifts and totals, the Log Shift sheet, calendar, Insights.
const [totalsShot, logShot, calendarShot, insightsShot] = app.screenshots;
const totalsAlt =
	"The Shifts screen for the week of Dec 6 to Dec 12, 2026: earned $538.70, $21.55 per hour, 25 hours, tips kept $445.00";
// public/cashout/hero.webp is the current store screenshot 01-week.png.
const heroAlt =
	"Cashout's Shifts screen for the week of Dec 6 to Dec 12, 2026: earned $718.29, $22.45 per hour, 32 hours, tips kept $608.00";

// How it works. The wording is the store listing's and the app's support text.
const steps = [
	{
		title: "Log Friday’s tip-out",
		body: "Your job and usual hours fill in for you. Type your tips and tap Save.",
		shot: logShot,
		alt: "The Log Shift screen: Juniper Bar, 5.5 hours, cash tips 64, card tips 187.40 and tip-out 25",
	},
	{
		title: "Hourly rate after tip-out",
		body: "Check wages and tips by week, month or year. Your hourly rate includes both.",
		shot: totalsShot,
		alt: totalsAlt,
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
				{/* 2. Hero: the app on the check paper, with the gold coin from its icon behind the phone. */}
				<Sheet className="mt-2 lg:mt-4">
					<Section
						theme={paper}
						className="overflow-x-clip pt-[clamp(2rem,1rem+3vw,3.5rem)] pb-[clamp(2.5rem,1rem+4vw,3.5rem)]"
					>
						<div className="grid items-center gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
							<div>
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
									<span className={ink}>Cashout for iPhone</span>
								</p>
								<h1
									className={cn(
										"text-balance font-app-display text-app-hero font-bold sm:mt-6",
										ink,
									)}
								>
									{app.intent}
								</h1>
								<p className="mt-5 max-w-app-text text-pretty text-app-lead text-app-muted">
									{app.answer}
								</p>
								<StoreButton app={app} theme={paper} className="mt-7" />
							</div>
							<div className="tl-feed relative isolate mx-auto w-full max-w-[15.5rem] sm:max-w-[17rem] lg:mr-12 lg:max-w-[18.5rem]">
								<div aria-hidden="true" className="tl-coin" />
								<PhoneFrame
									shot={heroShot(app)}
									alt={heroAlt}
									theme={paper}
									priority
									island
									bezel="#06150e"
									className="tl-phone max-w-none"
								/>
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

				{/* 3. How it works: the phones lie on the counter. */}
				<Section id="how" theme={felt} title="How it works">
					<ol className="grid gap-app-stack md:grid-cols-3">
						{steps.map((step, i) => (
							<li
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
								Cashout saves shifts on your iPhone. Export a backup file from
								Settings. Import a backup to add shifts without deleting
								existing entries.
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
					<Answers
						app={app}
						theme={paper}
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
