import { Footer, Page, PriceTable, Support, TopBar } from "../shared";
import { Hero } from "./Hero";
import { Features, HowItWorks } from "./Sections";
import { app, birch, chalk, graphite } from "./theme";

/** Offcut's landing page: the brief's seven sections, in order. */
export function OffcutPage() {
	return (
		<Page theme={chalk} className="oc-page">
			{/* 1. Top bar */}
			<TopBar app={app} theme={chalk} className="bg-app-bg" />

			<main id="main">
				{/* 2. Hero: the working calculator and the tape */}
				<Hero />
				{/* 3. How it works */}
				<HowItWorks />
				{/* 4. Features */}
				<Features />
				{/* 5. Price */}
				<PriceTable
					app={app}
					theme={birch}
					intro="The calculator is free and works offline. Buy Pro once, or subscribe by month or year."
					className="bg-app-surface"
				/>
				{/* 6. Support */}
				<Support app={app} theme={birch} />
			</main>

			{/* 7. Footer */}
			<Footer app={app} theme={graphite} />
		</Page>
	);
}
