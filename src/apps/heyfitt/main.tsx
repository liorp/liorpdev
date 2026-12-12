import "../shared/app.css";
import "@fontsource-variable/archivo";
import { useState } from "react";
import {
	apps,
	Footer,
	lightTheme,
	mount,
	Page,
	PhoneFrame,
	PlanComparison,
	PriceTable,
	pairings,
	Section,
	StoreButton,
	Support,
	TopBar,
} from "../shared";

const app = apps.heyfitt;
const theme = lightTheme(app.accent, {
	fonts: pairings.archivo,
	palette: {
		bg: "#fbfaf3",
		surface: "#edf0d9",
		text: "#003f30",
		muted: "#49645b",
		line: "#bccfc1",
		accent: app.accent,
		onAccent: "#fff",
	},
	// Night: the forest green of the sample-day band, cream type, the accent lifted to mint.
	dark: {
		scheme: "dark",
		palette: {
			bg: "#0a1814",
			surface: "#11241d",
			text: "#f3f1e4",
			muted: "#a9c3b6",
			line: "#284239",
			accent: "#4fd1a8",
			onAccent: "#04241b",
		},
	},
});

const entries = [
	{ name: "Brisk walk", minutes: 20, calories: 0, protein: 0 },
	{ name: "Banana oats", minutes: 0, calories: 350, protein: 12 },
	{ name: "Easy ride", minutes: 25, calories: 0, protein: 0 },
	{ name: "Walk intervals", minutes: 15, calories: 0, protein: 0 },
];

function DayLog() {
	const [logged, setLogged] = useState([true, true, false, false]);
	const totals = entries
		.filter((_, i) => logged[i])
		.reduce(
			(sum, item) => ({
				minutes: sum.minutes + item.minutes,
				calories: sum.calories + item.calories,
				protein: sum.protein + item.protein,
			}),
			{ minutes: 0, calories: 0, protein: 0 },
		);
	return (
		<section id="demo" className="bg-[#003f30] text-[#fbfaf3]">
			<div className="mx-auto max-w-app px-app-gutter grid md:grid-cols-2 items-center gap-8 md:gap-16 py-12 md:py-20">
				<div>
					<h2 className="font-bold text-app-title tracking-tight">
						Try a sample day
					</h2>
					<p className="mt-3 text-[#c3d9c9]">
						Tap an entry to see your totals change.
					</p>
					<output
						className="mt-7 grid grid-cols-3 tabular-nums"
						aria-live="polite"
					>
						{[
							[totals.minutes, "Minutes"],
							[totals.calories, "Calories"],
							[totals.protein, "Protein (g)"],
						].map(([value, label]) => (
							<span key={label} className="flex flex-col gap-1">
								<strong className="text-[clamp(2.5rem,5vw,4.5rem)] leading-none tracking-tight text-[#e1fb94]">
									{value}
								</strong>
								{label}
							</span>
						))}
					</output>
				</div>
				<fieldset>
					<legend className="sr-only">Sample journal entries</legend>
					{entries.map(({ name, minutes, calories, protein }, i) => (
						<label
							key={name}
							className="flex cursor-pointer items-center gap-3 border-b border-white/25 py-4 text-sm sm:text-base hover:text-[#e1fb94]"
						>
							<input
								type="checkbox"
								className="size-6 shrink-0 accent-[#e1fb94]"
								checked={logged[i]}
								onChange={() =>
									setLogged(logged.map((v, j) => (i === j ? !v : v)))
								}
							/>
							{name}
							<span className="ml-auto text-right tabular-nums">
								{minutes ? `${minutes} min` : `${calories} kcal · ${protein} g`}
							</span>
						</label>
					))}
				</fieldset>
			</div>
		</section>
	);
}

const screens = [
	{
		title: "Choose a plan",
		body: "Pick a training goal and a food preference to get workout and meal ideas.",
		shot: app.screenshots[1],
	},
	{
		title: "Log a meal",
		body: "Search by name, brand or barcode. Enter the weight in grams to calculate calories and protein.",
		shot: app.screenshots[2],
	},
	{
		title: "Review your day",
		body: "Look back at meals and workouts in your journal, or export your entries as a CSV.",
		shot: app.screenshots[3],
	},
];

function Walkthrough() {
	const [index, select] = useState(0);
	return (
		<Section
			theme={theme}
			className="bg-app-surface py-12 md:py-20"
			innerClassName="grid md:grid-cols-2 gap-8 items-center"
		>
			<div>
				<h2 className="font-bold text-app-title tracking-tight mb-6">
					Inside HeyFitt
				</h2>
				{screens.map(({ title, body }, i) => (
					<button
						key={title}
						type="button"
						onClick={() => select(i)}
						aria-pressed={index === i}
						className="group w-full flex gap-4 text-left py-5 border-t border-app-line aria-pressed:text-app-accent hover:text-app-accent"
					>
						<span className="font-app-mono pt-1">0{i + 1}</span>
						<span className="flex-1">
							<strong className="text-xl md:text-2xl">{title}</strong>
							{index === i && (
								<span className="block text-app-muted mt-2 max-w-sm">
									{body}
								</span>
							)}
						</span>
						<span aria-hidden="true" className="text-2xl">
							{index === i ? "↘" : "→"}
						</span>
					</button>
				))}
			</div>
			<div className="mx-auto w-[min(62vw,15rem)] md:order-first">
				<PhoneFrame
					theme={theme}
					shot={screens[index].shot}
					alt={`${screens[index].title} in HeyFitt`}
					className="shadow-xl"
				/>
			</div>
		</Section>
	);
}

function HeyFitt() {
	return (
		<Page theme={theme}>
			<TopBar app={app} theme={theme} />
			<main id="main">
				<Section
					theme={theme}
					className="py-7 sm:py-12 lg:py-14"
					innerClassName="grid items-center gap-7 md:grid-cols-[0.9fr_1.1fr] md:gap-10"
				>
					<div>
						<h1 className="text-[clamp(3.05rem,7.1vw,5.8rem)] font-extrabold leading-[0.94] tracking-[-0.065em]">
							Meals.
							<br />
							Workouts.
							<br />
							<span className="font-serif italic font-normal text-app-accent tracking-[-0.055em]">
								One journal.
							</span>
						</h1>
						<p className="mt-5 max-w-sm text-lg leading-snug text-app-muted md:text-xl">
							Log workouts and search over 326,000 foods offline. Your journal
							stays on your phone.
						</p>
						<div className="mt-6 flex flex-wrap items-center gap-5">
							<a
								href="#demo"
								className="inline-flex min-h-12 items-center gap-4 rounded-full bg-[#003f30] px-6 font-semibold text-white hover:bg-app-accent dark:bg-app-accent dark:text-app-on-accent dark:hover:bg-app-text"
							>
								Try a sample day <span aria-hidden="true">↓</span>
							</a>
							{app.storeUrl && <StoreButton app={app} theme={theme} />}
						</div>
					</div>
					<div className="relative aspect-square grid place-items-center overflow-hidden rounded-[1.6rem]">
						<img
							className="absolute inset-0 h-full w-full object-cover"
							src="/heyfitt/morning.webp"
							width={1254}
							height={1254}
							alt=""
							fetchPriority="high"
						/>
						<div className="relative w-[39%] -rotate-6">
							<PhoneFrame
								priority
								theme={theme}
								shot={app.screenshots[0]}
								alt="HeyFitt showing workout minutes, calories and protein for today"
								className="shadow-[8px_16px_24px_#181e0a66] border-black"
							/>
						</div>
					</div>
				</Section>
				<DayLog />
				<Walkthrough />
				<Section theme={theme} title="Free and Pro" id="features">
					<PlanComparison
						theme={theme}
						rows={[
							{ label: "Workout and meal ideas", free: true },
							{ label: "Offline lookup for over 326,000 foods", free: true },
							{ label: "Optional daily reminders", free: true },
							{ label: "Daily journal and CSV export", free: true },
							{
								label: "Log a meal in your own words",
								detail: "On phones with a supported on-device model",
								free: false,
							},
							{ label: "Four weeks of trends", free: false },
							{ label: "Start with a meal photo or scan a label", free: false },
						]}
					/>
					<p className="mt-6 max-w-app-text text-app-small text-app-muted">
						Food data from{" "}
						<a className="underline" href="https://www.opennutrition.app">
							OpenNutrition
						</a>{" "}
						and{" "}
						<a className="underline" href="https://world.openfoodfacts.org">
							© Open Food Facts contributors
						</a>
						.{" "}
						<a className="underline" href="/heyfitt/data/">
							Data and licenses
						</a>
					</p>
				</Section>
				<PriceTable
					app={app}
					theme={theme}
					intro="Eligible new subscribers get seven days free on the yearly plan. Subscriptions renew automatically. Cancel at least 24 hours before the trial or billing period ends to avoid the next charge."
				/>
				<Support app={app} theme={theme} className="bg-app-surface" />
			</main>
			<Footer app={app} theme={theme} />
		</Page>
	);
}
mount(<HeyFitt />);
