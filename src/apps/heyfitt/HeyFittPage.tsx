import {
	AppBar,
	Footer,
	Page,
	PhoneFrame,
	PlanComparison,
	PriceTable,
	Section,
	StoreButton,
	Support,
	TopBar,
} from "../shared";
import { ProteinDay } from "./ProteinDay";
import { app, theme } from "./theme";
import { Walkthrough } from "./Walkthrough";

// Free and Pro from store/listing.en-US.json and PRODUCT.md.
const features = [
	{ label: "Workout and meal ideas", free: true },
	{ label: "Offline lookup for over 326,000 foods", free: true },
	{ label: "Optional daily reminders", free: true },
	{ label: "Daily journal and CSV export", free: true },
	{ label: "Weight, water and mood in the daily log", free: true },
	{
		label: "Log a meal in your own words",
		detail: "On phones with a supported on-device model",
		free: false,
	},
	{ label: "Four weeks of trends", free: false },
	{ label: "Start with a meal photo or scan a label", free: false },
];

export function HeyFittPage() {
	return (
		<Page theme={theme} className="hf-page">
			<TopBar app={app} theme={theme} />
			<main id="main">
				<Section
					theme={theme}
					className="py-7 sm:py-12 lg:py-14"
					innerClassName="grid items-center gap-7 md:grid-cols-[0.9fr_1.1fr] md:gap-10"
				>
					<div>
						<AppBar app={app} />
						<h1 className="hf-hero-h1 mt-3 sm:mt-6">
							Your personal trainer
							<br />
							<em>always online</em>
						</h1>
						<p className="mt-5 max-w-md text-lg leading-snug text-app-muted md:text-xl">
							Pick strength, endurance or mobility and get workout and meal
							ideas for today. Log food from 326,000 items and watch your
							protein add up.
						</p>
						<div className="mt-6">
							<StoreButton app={app} theme={theme} />
						</div>
					</div>
					<div className="relative grid aspect-square place-items-center overflow-hidden rounded-[1.6rem]">
						<img
							className="absolute inset-0 h-full w-full object-cover"
							src="/heyfitt/morning.webp"
							width={800}
							height={800}
							alt=""
							fetchPriority="high"
							decoding="async"
						/>
						<div className="relative w-[39%] -rotate-6">
							<PhoneFrame
								priority
								theme={theme}
								shot={app.screenshots[0]}
								alt="HeyFitt showing workout minutes, calories and protein for today"
								className="border-black shadow-[8px_16px_24px_#181e0a66]"
							/>
						</div>
					</div>
				</Section>
				<section id="demo" className="hf-band">
					<div className="mx-auto grid max-w-app items-center gap-8 px-app-gutter py-12 md:grid-cols-2 md:gap-16 md:py-20">
						<div>
							<h2 className="text-app-title font-bold tracking-tight">
								Watch your protein add up
							</h2>
							<p className="mt-3 max-w-md text-lg text-[#c3d9c9]">
								Tap what you ate today. The numbers come from the same food
								table the app searches.
							</p>
						</div>
						<ProteinDay />
					</div>
				</section>
				<Walkthrough />
				<Section theme={theme} title="Free and Pro" id="features">
					<PlanComparison theme={theme} rows={features} />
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
					intro="HeyFitt is not on the App Store yet. Prices will appear here when it ships."
				/>
				<Support app={app} theme={theme} className="bg-app-surface" />
			</main>
			<Footer app={app} theme={theme} />
		</Page>
	);
}
