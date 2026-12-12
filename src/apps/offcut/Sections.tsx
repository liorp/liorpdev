import {
	PhoneFrame,
	PlanComparison,
	Reveal,
	type Screenshot,
	Section,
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
					<li key={step.title}>
						<Reveal delay={i * 70} className="flex flex-col gap-5">
							<Detail step={step} />
							<div className="grid grid-cols-[auto_1fr] items-start gap-x-3">
								<span
									aria-hidden="true"
									className="mt-0.5 flex h-7 min-w-7 items-center justify-center rounded-[0.3rem] bg-(--oc-badge) px-1.5 font-app-display text-[1.25rem] leading-none font-bold text-[#F4C04E]"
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
						</Reveal>
					</li>
				))}
			</ol>
		</Section>
	);
}

/* ---------- 4. Features: what is free, what is Pro. Straight from the store listing ---------- */

const features = [
	{
		label: "Feet, inches and exact fractions",
		detail: "Set rounding from 1/2 to 1/64 inch.",
		free: true,
	},
	{ label: "Area and volume", free: true },
	{ label: "Imperial and metric conversions", free: true },
	{ label: "Reuse or share the calculation tape", free: true },
	{ label: "Rafter and stair calculations", free: false },
	{ label: "Board feet and lumber cost", free: false },
	{ label: "Concrete volume and bag counts", free: false },
	{ label: "Stud and plate counts", free: false },
	{ label: "Named results and CSV export", free: false },
	{ label: "Ad removal", free: false },
];

export function Features() {
	return (
		<Section id="features" theme={birch} title="Free and Pro" className="pt-0">
			<div className="grid items-start gap-app-stack lg:grid-cols-[minmax(0,1fr)_auto]">
				<div>
					<PlanComparison rows={features} theme={birch} />
					<p className="mt-6 text-app-small text-app-muted">
						When available, watch an ad to use a trade tool once.
					</p>
				</div>
				<div className="flex items-start justify-center gap-5 sm:gap-7 lg:pt-10">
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
