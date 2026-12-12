import "../shared/app.css";
import "@fontsource-variable/archivo";
import { useState } from "react";
import {
	apps,
	Footer,
	lightTheme,
	mount,
	Page,
	PlanComparison,
	PriceTable,
	pairings,
	Section,
	Steps,
	StoreButton,
	Support,
	TopBar,
} from "../shared";

const app = apps.heyfitt;
const theme = lightTheme(app.accent, {
	fonts: pairings.archivo,
	palette: {
		bg: "#f8f9ef",
		surface: "#e6efe5",
		text: "#003f30",
		muted: "#49645b",
		line: "#bccfc1",
		accent: app.accent,
		onAccent: "#fff",
	},
});

const workouts = [
	{ name: "Brisk walk", minutes: 20 },
	{ name: "Easy ride", minutes: 25 },
	{ name: "Walk intervals", minutes: 15 },
];

function TrainingLog() {
	const [logged, setLogged] = useState([true, false, false]);
	const total = workouts.reduce(
		(sum, workout, i) => sum + (logged[i] ? workout.minutes : 0),
		0,
	);
	return (
		<fieldset className="min-w-0 rounded-[2rem] bg-[#004634] p-6 text-[#f8f9ef] sm:p-10">
			<legend className="sr-only">Sample workout log</legend>
			<div className="flex items-center justify-between gap-3 text-sm font-semibold">
				<span>Sample day</span>
				<span>Endurance</span>
			</div>
			<output className="my-5 block font-bold tabular-nums text-[#bafad6]">
				<span className="text-[clamp(5rem,10vw,8rem)] leading-none tracking-[-0.04em]">
					{total}
				</span>{" "}
				<span className="text-3xl">min</span>
			</output>
			<div
				className="mb-6 flex h-10 gap-1 overflow-hidden rounded-sm"
				aria-hidden="true"
			>
				{workouts.map(({ name, minutes }, i) => (
					<div key={name} style={{ flex: minutes }} className="flex gap-[3px]">
						{Array.from({ length: minutes / 5 }, (_, j) => (
							<span
								key={name + String(j * 5)}
								className={`flex-1 rounded-sm ${logged[i] ? "bg-[#bafad6]" : "bg-[#327260]"}`}
							/>
						))}
					</div>
				))}
			</div>
			<p className="mb-2 text-sm text-[#bafad6]">
				Check a workout to add its minutes.
			</p>
			{workouts.map(({ name, minutes }, i) => (
				<label
					key={name}
					className="flex min-h-14 cursor-pointer items-center gap-3 border-t border-[#5b8f7d] font-medium hover:text-[#bafad6]"
				>
					<input
						className="size-6 accent-[#bafad6]"
						type="checkbox"
						checked={logged[i]}
						onChange={() =>
							setLogged(
								logged.map((value, index) => (index === i ? !value : value)),
							)
						}
					/>
					{name}
					<span className="ml-auto tabular-nums">{minutes} min</span>
				</label>
			))}
		</fieldset>
	);
}

function HeyFitt() {
	return (
		<Page theme={theme}>
			<TopBar app={app} theme={theme} />
			<main id="main">
				<Section
					theme={theme}
					innerClassName="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16"
				>
					<div>
						<h1 className="text-balance text-app-hero font-extrabold">
							Log workouts and meals offline.
						</h1>
						<p className="mt-6 max-w-md text-app-lead text-app-muted">
							Choose a plan and track your daily totals on your phone.
						</p>
						<StoreButton app={app} theme={theme} className="mt-7" />
					</div>
					<TrainingLog />
				</Section>
				<Section
					theme={theme}
					title="From plan to journal"
					className="bg-app-surface"
				>
					<Steps
						theme={theme}
						steps={[
							{
								title: "Pick a plan",
								body: "Choose a training goal and a food preference.",
								shot: app.screenshots[1],
							},
							{
								title: "Record a meal",
								body: "Find a food by name, brand or barcode. Enter grams to calculate calories and protein.",
								shot: app.screenshots[2],
							},
							{
								title: "Check your totals",
								body: "See workout minutes and nutrition for the day.",
								shot: app.screenshots[0],
							},
						]}
					/>
				</Section>
				<Section theme={theme} title="Free and Pro" id="features">
					<PlanComparison
						theme={theme}
						rows={[
							{ label: "Workout and meal ideas", free: true },
							{ label: "Offline lookup for over 326,000 foods", free: true },
							{ label: "Optional daily reminders", free: true },
							{ label: "Daily journal and CSV export", free: true },
							{
								label: "Quick text",
								detail: "On phones with a supported on-device model",
								free: false,
							},
							{ label: "Four weeks of trends", free: false },
							{ label: "Meal photos and label scanning", free: false },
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
					intro="Subscriptions renew automatically. The yearly trial becomes a paid subscription unless you cancel at least 24 hours before it ends."
				/>
				<Support app={app} theme={theme} className="bg-app-surface" />
			</main>
			<Footer app={app} theme={theme} />
		</Page>
	);
}
mount(<HeyFitt />);
