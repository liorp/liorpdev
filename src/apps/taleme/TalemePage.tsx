import type { CSSProperties } from "react";
import {
	AppBar,
	Footer,
	Page,
	PriceTable,
	plain,
	Section,
	StoreButton,
	Support,
	TopBar,
	themed,
} from "../shared";
import { reveal } from "../shared/motion";
import { PassTheWord } from "./PassTheWord";
import {
	app,
	barTheme,
	inkTheme,
	paperTheme,
	tableTheme,
	vermilionTheme,
} from "./theme";

const [revealShot, writing, handoff, room, setup] = app.screenshots;
type Shot = {
	src: string;
	width: number;
	height: number;
	alt: string;
	tone?: "vermilion" | "outline";
};

// How it works. Wording from the store listing and the app's own "How to play" text.
const steps: { title: string; body: string; shot: Shot; tilt: string }[] = [
	{
		title: "Write from one word",
		body: "Write a sentence using the single word clue. The rest of the story stays hidden.",
		shot: {
			...writing,
			alt: "The writing screen shows a one-word clue above the sentence box.",
		},
		tilt: "-2deg",
	},
	{
		title: "Pass with one word showing",
		body: "Pass it to the next player. They see only your last word.",
		shot: {
			...handoff,
			alt: "The hand-off screen: Pass to Maya. Everyone else, look away.",
			tone: "vermilion",
		},
		tilt: "1.6deg",
	},
	{
		title: "Read it aloud together",
		body: "After ten sentences, the whole story is revealed line by line, with who wrote each line.",
		shot: {
			...revealShot,
			alt: "The reveal screen: a finished story with the author beside each sentence",
		},
		tilt: "-1.2deg",
	},
];

// Features: the titled sections of the store description, word for word.
const groups = app.description
	.filter((section) => section.title)
	.map((section) => ({
		title: section.title as string,
		items: section.blocks.flatMap((block) =>
			block.type === "list" ? block.items.map(plain) : [],
		),
	}));
const [passAndPlay, online, ...otherFeatures] = groups;

/**
 * One app screen. `cut` shows only its upper part, with a torn lower edge: "phone" does that
 * below 768px, "always" at every width.
 */
function ShotFrame({
	shot,
	tilt,
	cut,
}: {
	shot: Shot;
	tilt?: string;
	cut: "phone" | "always";
}) {
	return (
		<div
			className="tm-shot"
			data-tone={shot.tone}
			data-cut={cut}
			style={{ "--tilt": tilt } as CSSProperties}
		>
			<div className="tm-shot-clip">
				<img
					src={shot.src}
					alt={shot.alt}
					width={shot.width}
					height={shot.height}
					loading="lazy"
					decoding="async"
				/>
			</div>
		</div>
	);
}

function FeatureCopy({
	group,
	className,
}: {
	group: (typeof groups)[number];
	className?: string;
}) {
	return (
		<div className={className}>
			<h3 className="font-app-display">
				{group.title}
				<span className="tm-tag">Free</span>
			</h3>
			<ul className="tm-list text-app-body">
				{group.items.map((item) => (
					<li key={item}>{item}</li>
				))}
			</ul>
		</div>
	);
}

export function TalemePage() {
	return (
		<Page theme={barTheme} className="tm">
			{/* 1. Top bar */}
			<TopBar
				app={app}
				theme={barTheme}
				className="tm-topbar border-b-[2.5px] bg-app-bg backdrop-blur-none"
			/>

			<main id="main">
				{/* 2. Hero: the sentence, and a round of the game to play */}
				<section {...themed(vermilionTheme, "tm-hero tm-grain")}>
					<div className="mx-auto grid max-w-app gap-app-stack px-app-gutter lg:grid-cols-[minmax(0,1fr)_27.5rem] lg:items-start lg:gap-14">
						<div className="lg:pt-[4.75rem]">
							<AppBar app={app} className="mb-3 text-[var(--tm-ink)] sm:mb-5" />
							<h1 className="tm-h1 font-app-display">
								<span className="tm-h1-top">
									{app.intent
										.split(" ")
										.slice(0, -1)
										.map((word, i) => (
											<span key={word}>
												<span
													className="tm-hw"
													style={{ "--i": i } as CSSProperties}
												>
													{word}
												</span>{" "}
											</span>
										))}
								</span>
								<span className="tm-h1-slab">
									{app.intent.split(" ").at(-1)}
								</span>
							</h1>
							<p className="app-hero-answer mt-8 max-w-[31rem] text-pretty text-app-lead font-medium">
								{app.answer}
							</p>
							<div className="app-hero-cta mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
								<StoreButton
									app={app}
									theme={vermilionTheme}
									className="tm-store"
								/>
								<a
									href="https://taleme.liorp.dev"
									className="text-app-small font-semibold underline underline-offset-4"
								>
									Play in your browser
								</a>
								<p className="max-w-[17rem] text-app-small font-semibold">
									Free to play. Pass and play works offline and without an
									account.
								</p>
							</div>
						</div>
						<PassTheWord />
					</div>
					<div className="tm-tear" aria-hidden="true" />
				</section>

				{/* 3. How it works */}
				<Section
					id="how"
					theme={inkTheme}
					title="How it works"
					className="tm-how"
				>
					<ol className="tm-steps">
						{steps.map((step, i) => (
							<li
								ref={reveal}
								key={step.title}
								className="tm-step"
								style={{ "--i": i } as CSSProperties}
							>
								<ShotFrame shot={step.shot} tilt={step.tilt} cut="phone" />
								<div className="tm-step-copy">
									<span className="tm-token" aria-hidden="true">
										{i + 1}
									</span>
									<div>
										<h3 className="font-app-display text-app-heading">
											{step.title}
										</h3>
										<p className="text-app-body text-app-muted">{step.body}</p>
									</div>
								</div>
							</li>
						))}
					</ol>
				</Section>

				{/* 4. Features */}
				<Section
					id="features"
					theme={paperTheme}
					title="Features"
					intro="Every feature is free. The app shows ads, and Remove Ads is a one-time purchase."
					className="tm-features tm-grain"
				>
					<div className="tm-feature tm-feature-a">
						<ShotFrame
							shot={{
								...setup,
								alt: "The setup screen with four named players: Maya, Sam, Ari and Noor",
								tone: "outline",
							}}
							tilt="-1.5deg"
							cut="always"
						/>
						<FeatureCopy group={passAndPlay} />
					</div>
					<div className="tm-feature tm-feature-b">
						<FeatureCopy group={online} />
						<ShotFrame
							shot={{
								...room,
								alt: "An online waiting room: Maya hosts and one seat is open",
								tone: "outline",
							}}
							tilt="1.5deg"
							cut="always"
						/>
					</div>
					{otherFeatures.map((group) => (
						<FeatureCopy
							key={group.title}
							group={group}
							className="tm-feature tm-feature-c"
						/>
					))}
				</Section>

				{/* 5. Price and 6. Support: the shared sections */}
				<PriceTable
					app={app}
					theme={paperTheme}
					className="tm-price tm-grain border-t-[2.5px] border-app-text"
				/>
				<Support app={app} theme={tableTheme} className="tm-support" />
			</main>

			{/* 7. Footer */}
			<Footer app={app} theme={inkTheme} />
		</Page>
	);
}
