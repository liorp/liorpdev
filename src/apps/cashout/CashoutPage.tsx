import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
	type Block,
	Footer,
	Page,
	PhoneFrame,
	PriceTable,
	plain,
	Section,
	StoreButton,
	Support,
	TopBar,
	themed,
} from "../shared";
import { ShiftCheck } from "./ShiftCheck";
import { app, felt, paper } from "./theme";

// public/cashout/s1.jpg to s4.jpg: shifts and totals, the Log Shift sheet, calendar, Insights.
const [totalsShot, logShot, calendarShot, insightsShot] = app.screenshots;

// How it works. The wording is the store listing's and the app's support text.
const steps = [
	{
		title: "Log a shift",
		body: "Your job and usual hours fill in for you. Type your tips and tap Save.",
		shot: logShot,
		alt: "The Log Shift screen: Juniper Bar, 5.5 hours, cash tips 64, card tips 187.40 and tip-out 25",
	},
	{
		title: "See your totals",
		body: "Totals for the week, month or year show wages, cash tips, card tips, tip-out and tips kept. Your hourly rate counts wages and tips together.",
		shot: totalsShot,
		alt: "The Shifts screen for the week of Dec 6 to Dec 12: earned $487.58, $18.40 per hour, 26.5 hours, tips kept $389.00",
	},
	{
		title: "Look back by day",
		body: "The calendar shows what you earned each day. Tap any shift to edit or delete it.",
		shot: calendarShot,
		alt: "The calendar for December 2026, with the amount earned on each day worked",
	},
];

const section = (title: string): Block[] =>
	app.description.find((s) => s.title === title)?.blocks ?? [];

/** A list from the store description as lines: the first sentence, then the rest as a note. */
const lines = (title: string) =>
	section(title)
		.flatMap((block) => (block.type === "list" ? block.items : []))
		.map((item) => {
			const text = plain(item);
			const stop = text.indexOf(". ");
			return stop === -1
				? { title: text, note: undefined }
				: { title: text.slice(0, stop), note: text.slice(stop + 2) };
		});

const free = lines("Free features");
const pro = lines("Cashout Pro");

// "Your data" in the store description: the first sentence is the claim, the rest explains it.
const dataText = section("Your data")
	.map((block) => (block.type === "p" ? plain(block.content) : ""))
	.join(" ");
const dataStop = dataText.indexOf(". ");
const dataClaim = dataText.slice(0, dataStop + 1);
const dataRest = dataText.slice(dataStop + 2);

// The line the store description ends its prices with. It goes under the check, as on a receipt.
const taxNote = section("Prices")
	.map((block) => (block.type === "p" ? plain(block.content) : ""))
	.find((text) => text.includes("tax advice"));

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

function FeatureList({
	title,
	items,
}: {
	title: string;
	items: { title: string; note?: string }[];
}) {
	return (
		<div>
			<h3
				className={cn(
					"border-b-[1.5px] border-[var(--tl-ink)] pb-3 font-app-display text-app-heading font-bold",
					ink,
				)}
			>
				{title}
			</h3>
			<ul>
				{items.map((item) => (
					<li key={item.title} className="border-b border-app-line py-3.5">
						<p className="text-pretty text-app-body font-medium">
							{item.title}
						</p>
						{item.note && (
							<p className="mt-1.5 text-pretty text-app-small text-app-muted">
								{item.note}
							</p>
						)}
					</li>
				))}
			</ul>
		</div>
	);
}

export function CashoutPage() {
	return (
		<Page theme={felt} className="tl-page">
			{/* 1. Top bar */}
			<TopBar app={app} theme={felt} />

			<main id="main">
				{/* 2. Hero: the check you fill in. */}
				<Sheet className="mt-2 lg:mt-4">
					<Section
						theme={paper}
						className="pt-[clamp(2rem,1rem+3vw,3.25rem)] pb-[clamp(1.25rem,0.5rem+3vw,3rem)]"
					>
						<div className="grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
							<h1
								className={cn(
									"text-balance font-app-display text-app-hero font-bold",
									ink,
								)}
							>
								See what you earn per hour.
							</h1>
							<div>
								<p className="max-w-app-text text-pretty text-app-lead text-app-muted">
									Cashout is a tip log for servers, bartenders and delivery
									drivers. Log a shift in about 10 seconds.
								</p>
								<StoreButton app={app} theme={paper} className="mt-5" />
							</div>
						</div>
						<ShiftCheck className="tl-feed mt-[clamp(1.75rem,1rem+2.5vw,2.5rem)]" />
						{taxNote && (
							<p className="mt-4 text-pretty text-app-small text-app-muted">
								{taxNote}
							</p>
						)}
					</Section>
				</Sheet>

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
					{/* 4. Features: free and Pro, as two columns of a ledger. */}
					<Section
						id="features"
						theme={paper}
						title={<span className={ink}>Features</span>}
						intro="The free version logs shifts, shows totals and the calendar, and makes backups. These have no limits."
					>
						<div className="grid gap-app-stack md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_15.5rem]">
							<FeatureList title="Free" items={free} />
							<FeatureList title="Cashout Pro" items={pro} />
							<PhoneFrame
								shot={insightsShot}
								alt="The Insights screen in Cashout Pro: weekly and monthly goals, best day of the week by hourly rate, and a weekly trend chart"
								theme={paper}
								className="mx-auto md:col-span-2 lg:col-span-1"
							/>
						</div>

						{dataStop !== -1 && (
							<div className="mt-app-section grid gap-x-12 gap-y-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
								<h3
									className={cn(
										"text-balance font-app-display text-app-title font-bold",
										ink,
									)}
								>
									{dataClaim}
								</h3>
								<p className="max-w-app-text text-pretty text-app-body text-app-muted">
									{dataRest}
								</p>
							</div>
						)}
					</Section>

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
