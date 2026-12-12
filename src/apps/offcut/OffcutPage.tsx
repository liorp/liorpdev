import { Answers, Footer, Page, PriceTable, Support, TopBar } from "../shared";
import { ToolSection } from "../shared/ToolSection";
import { Hero } from "./Hero";
import { Features, HowItWorks } from "./Sections";
import ToolControls from "./ToolControls";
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
				<ToolSection app={app} theme={chalk}>
					<ToolControls />
				</ToolSection>
				{/* 5. Price */}
				<PriceTable app={app} theme={birch} className="bg-app-surface" />
				<Answers app={app} theme={chalk} />
				{/* 6. Support */}
				<Support app={app} theme={birch} />
			</main>

			{/* 7. Footer */}
			<Footer app={app} theme={graphite} />
		</Page>
	);
}
