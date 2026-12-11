import {
	type Inline,
	PhoneFrame,
	Runs,
	type Screenshot,
	Section,
	themed,
	usd,
} from "../shared";
import { app, birch, graphite } from "./theme";

const [calculatorShot, chainShot, rafterShot, stairsShot] = app.screenshots;

/* ---------- 3. How it works ---------- */

type Step = {
	title: string;
	body: string;
	/** The real screenshot this step is about, and the first row of the part shown. */
	shot: Screenshot;
	from: number;
	alt: string;
};

// Wording from the app's support text and store listing.
const steps: Step[] = [
	{
		title: "Type the number, then its unit",
		body: "5 ft 3 in 7 /16 enters 5′ 3 7/16″. The amber row holds the fractions, /2 to /64. The blue row holds ft, in, mm, cm and m.",
		shot: calculatorShot,
		from: 270,
		alt: "The app's readout shows 4′ 3 13/16″ above the amber fraction row and the blue unit row",
	},
	{
		title: "Chain the math",
		body: "Add, subtract, multiply and divide dimensions. Length × length gives square feet. Multiply by a depth to get cubic yards.",
		shot: chainShot,
		from: 148,
		alt: "The app's tape shows 12′ 6″ × 10′ 0″ = 125 sq ft, then 125 sq ft × 4″ = 1.543 cu yd",
	},
	{
		title: "Reuse a result from the tape",
		body: "Every calculation goes on a scrolling tape. Tap a line to put its result back into the calculator.",
		shot: calculatorShot,
		from: 0,
		alt: "The app's tape lists 12′ 0″ ÷ 1′ 4″ = 9, then 3′ 3 3/8″, then 8′ 7 5/8″ ÷ 2 = 4′ 3 13/16″",
	},
];

/** Rows of the screenshot each step shows. */
const SPAN = 330;

/** A part of a real screenshot at full width: `SPAN` rows starting at `from`. */
function Detail({ step }: { step: Step }) {
	const { shot, from } = step;
	return (
		<div
			className="overflow-hidden rounded-app border border-app-line bg-app-bg"
			style={{ aspectRatio: `${shot.width} / ${SPAN}` }}
		>
			<img
				src={shot.src}
				width={shot.width}
				height={shot.height}
				alt={step.alt}
				loading="lazy"
				decoding="async"
				className="size-full object-cover"
				style={{ objectPosition: `0 ${(from / (shot.height - SPAN)) * 100}%` }}
			/>
		</div>
	);
}

export function HowItWorks() {
	return (
		<Section id="how" theme={birch} title="How it works">
			<ol className="grid gap-app-stack md:grid-cols-3 md:gap-app-gap">
				{steps.map((step, i) => (
					<li key={step.title} className="flex flex-col gap-5">
						<Detail step={step} />
						<div className="grid grid-cols-[auto_1fr] items-start gap-x-3">
							<span
								aria-hidden="true"
								className="mt-0.5 flex h-7 min-w-7 items-center justify-center rounded-[0.3rem] bg-app-text px-1.5 font-app-display text-[1.25rem] leading-none font-bold text-[#F4C04E]"
							>
								{i + 1}
							</span>
							<h3 className="font-app-display text-app-heading font-bold">
								{step.title}
							</h3>
							<p className="col-start-2 mt-2 text-app-body text-app-muted">
								{step.body}
							</p>
						</div>
					</li>
				))}
			</ol>
		</Section>
	);
}

/* ---------- 4. Features: what is free, what is Pro. Straight from the store listing ---------- */

const listed = (title: string): Inline[][] =>
	app.description
		.find((section) => section.title === title)
		?.blocks.flatMap((block) => (block.type === "list" ? block.items : [])) ??
	[];

const freeGroups = ["Entering dimensions", "Conversions", "History tape"];

export function Features() {
	const pro = listed("Offcut Pro");
	return (
		<Section
			id="features"
			theme={birch}
			title="Features"
			intro="The calculator is free. Offcut Pro adds five trade tools and saved results."
			className="pt-0"
		>
			<h3 className="font-app-display text-[1.75rem] leading-tight font-bold">
				Free
			</h3>
			<div className="mt-5 grid gap-x-app-gap gap-y-10 md:grid-cols-3">
				{freeGroups.map((title) => (
					<div key={title} className="border-t-2 border-app-text pt-4">
						<h4 className="text-app-body font-semibold">{title}</h4>
						<ul className="mt-3 divide-y divide-app-line text-app-body text-app-muted">
							{listed(title).map((item, i) => (
								<li key={i} className="py-3 first:pt-0">
									<Runs runs={item} />
								</li>
							))}
						</ul>
					</div>
				))}
			</div>

			<div
				{...themed(
					graphite,
					"mt-app-stack grid grid-cols-[minmax(0,1fr)] gap-10 rounded-app-lg bg-app-bg p-7 text-app-text sm:p-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:p-14",
				)}
			>
				<div>
					<h3 className="font-app-display text-app-title font-bold">
						Offcut Pro
					</h3>
					<p className="mt-3 max-w-[30rem] text-app-lead text-app-muted">
						Trade tools and saved results, with ads turned off.
					</p>
					<ul className="mt-8 grid gap-x-10 text-app-body sm:grid-cols-2">
						{pro.map((item, i) => (
							<li
								key={i}
								className="grid grid-cols-[auto_1fr] gap-3 border-t border-app-line py-3.5"
							>
								<span
									aria-hidden="true"
									className="mt-[0.3em] h-[0.9em] w-0.5 bg-app-accent"
								/>
								<span>
									<Runs runs={item} />
								</span>
							</li>
						))}
					</ul>
					{app.prices.lifetime != null && (
						<p className="mt-8 text-app-body text-app-muted">
							Pro Lifetime is {usd(app.prices.lifetime)}, paid once.{" "}
							<a
								href="#price"
								className="font-semibold text-app-text underline underline-offset-4"
							>
								See all prices
							</a>
						</p>
					)}
				</div>
				<div className="flex items-start justify-center gap-4 sm:gap-6">
					<figure className="w-1/2 max-w-[13rem] lg:w-[13rem]">
						<PhoneFrame
							shot={rafterShot}
							alt="Rafter and Triangle in the app: a 12′ run at 6 in 12 pitch gives a 6′ 0″ rise, a 13′ 5″ diagonal and a 26.6° angle"
							theme={graphite}
						/>
						<figcaption className="mt-3 text-app-small text-app-muted">
							{rafterShot.caption}
						</figcaption>
					</figure>
					<figure className="mt-10 w-1/2 max-w-[13rem] lg:w-[13rem]">
						<PhoneFrame
							shot={stairsShot}
							alt="Stairs in the app: a 9′ 0 1/2″ total rise gives 14 risers of 7 3/4″, 13 treads and a 14′ 1 5/16″ stringer"
							theme={graphite}
						/>
						<figcaption className="mt-3 text-app-small text-app-muted">
							{stairsShot.caption}
						</figcaption>
					</figure>
				</div>
			</div>
		</Section>
	);
}
