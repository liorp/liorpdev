import { useId, useState } from "react";
import { AppBar, EaseText, PhoneFrame, StoreButton } from "../shared";
import { reveal } from "../shared/motion";
import { ageFromShare, ageLabel, awakeShare, duration } from "./rules";
import { app, theme } from "./theme";

function Slider({
	label,
	value,
	text,
	min,
	max,
	step,
	onChange,
}: {
	label: string;
	value: number;
	text: string;
	min: number;
	max: number;
	step: number;
	onChange: (v: number) => void;
}) {
	const id = useId();
	return (
		<div className="dw-slider">
			<div className="flex items-baseline justify-between gap-3">
				<label htmlFor={id}>{label}</label>
				<output htmlFor={id}>{text}</output>
			</div>
			<input
				id={id}
				type="range"
				min={min}
				max={max}
				step={step}
				value={value}
				aria-valuetext={text}
				onChange={(e) => onChange(Number(e.target.value))}
			/>
		</div>
	);
}

const shot = {
	src: "/deepwave/hero.webp",
	width: 640,
	height: 1391,
	caption: null,
};

export function Hero() {
	return (
		<section className="dw-night-hero dw-hero">
			<div className="mx-auto grid max-w-app items-center gap-10 px-app-gutter pb-12 md:grid-cols-[1.1fr_0.9fr] md:gap-14 md:pb-16">
				<div className="app-hero-enter dw-hero-copy">
					<AppBar app={app} className="mb-3 text-[#E3E9FF] sm:mb-5" />
					<h1>
						How old is <span>your sleep?</span>
					</h1>
					<p>
						DeepWave reads the sleep your Apple Watch already tracks. See your
						deep sleep every night, a sleep score, your sleep age, and what late
						coffee does to all of it.
					</p>
					<StoreButton app={app} theme={theme} />
				</div>
				<div className="app-hero-enter app-hero-lead dw-hero-phone">
					<PhoneFrame
						priority
						island
						theme={theme}
						shot={shot}
						alt="DeepWave showing 1 h 05 min of deep sleep with the night's stages"
						className="mx-auto max-w-[19rem]"
					/>
				</div>
			</div>
		</section>
	);
}

/** Sleep age for one night, with the app's formula (rules.ts, ported from core/src/sleep_age.rs). */
export function SleepAge() {
	const [you, setYou] = useState(35);
	const [asleep, setAsleep] = useState(435);
	const [awake, setAwake] = useState(25);
	const share = awakeShare({ asleep, awake, appleWatch: true });
	const raw = ageFromShare(share);
	const age = Math.min(80, Math.max(20, raw));
	const gap = Math.abs(age - you);
	const edge = raw < 20 || raw > 80 ? "At least " : "";
	const figure = raw > 80 ? "80+" : raw < 20 ? "≤20" : String(age);
	const versus =
		age === you
			? "The same as you."
			: `${edge}${gap} ${gap === 1 ? "year" : "years"} ${age < you ? "younger" : "older"} than you.`;

	return (
		<section className="dw-night-hero dw-age-hero">
			<div className="mx-auto grid max-w-app items-center gap-10 px-app-gutter pb-16 md:grid-cols-2 md:gap-14 md:pb-20">
				<div ref={reveal} className="dw-hero-copy">
					<h2>
						Find your <span>sleep age</span>
					</h2>
					<p>
						The age of healthy sleepers in sleep labs who wake as much as you
						do. Move the sliders to try a night.
					</p>
				</div>
				<div ref={reveal} className="dw-age-card">
					<div aria-live="polite">
						<p className="text-app-small text-app-muted">Your sleep age</p>
						<p className="dw-age-figure mt-2">
							<span aria-hidden="true">
								<EaseText value={figure} />
							</span>
							<span className="sr-only">{ageLabel(raw)}</span>
						</p>
						<p className="mt-2 text-app-body font-semibold">{versus}</p>
					</div>
					<div className="mt-7 grid gap-5">
						<Slider
							label="Your age"
							value={you}
							text={String(you)}
							min={18}
							max={80}
							step={1}
							onChange={setYou}
						/>
						<Slider
							label="Asleep on a usual night"
							value={asleep}
							text={duration(asleep)}
							min={300}
							max={570}
							step={15}
							onChange={setAsleep}
						/>
						<Slider
							label="Awake during the night"
							value={awake}
							text={`${awake} min`}
							min={0}
							max={90}
							step={5}
							onChange={setAwake}
						/>
					</div>
					<p className="mt-6 text-app-small text-app-muted">
						The app's formula, with the 10 awake minutes it adds for Apple
						Watch. In the app it uses your last 30 nights. Sleep age is part of
						Pro.{" "}
						<a
							className="underline underline-offset-4 hover:text-app-text"
							href="https://doi.org/10.1016/S2213-2600(19)30057-8"
						>
							Boulos 2019
						</a>
					</p>
				</div>
			</div>
		</section>
	);
}
