import { MinusIcon, PlusIcon } from "@radix-ui/react-icons";
import {
	type CSSProperties,
	type KeyboardEvent,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { cn } from "@/lib/utils";
import { themed } from "../shared";
import {
	bandSpan,
	classifyIndex,
	formatTemp,
	type GuidelineTable,
	type GuidelineTableID,
	scaleMax,
	scaleMin,
	severityFill,
	tables,
} from "./tables";
import { categoryTheme } from "./theme";

/** The slider works in whole tenths of a degree, the resolution the tables are printed in. */
const minTenths = scaleMin * 10;
const maxTenths = scaleMax * 10;
const clampTenths = (t: number) =>
	Math.min(maxTenths, Math.max(minTenths, Math.round(t)));

const degrees = Array.from(
	{ length: scaleMax - scaleMin + 1 },
	(_, i) => scaleMin + i,
);

type Layer = {
	id: number;
	fill: string;
	/** Where the new colour spreads from, in px from the section's top left, and how far. */
	x: number;
	y: number;
	r: number;
	wipe: boolean;
};

type Props = {
	table: GuidelineTable;
	tenths: number;
	onTable: (id: GuidelineTableID) => void;
	onTenths: (tenths: number) => void;
	/** On load the marker runs up the scale once, from one reading to another. null skips it. */
	intro: { from: number; to: number } | null;
};

/** The colour bands of one table, laid out on the 70 to 95 °F scale. Decorative: names are printed nearby. */
export function BandStrip({
	table,
	current,
	className,
}: {
	table: GuidelineTable;
	current?: number;
	className?: string;
}) {
	return (
		<div aria-hidden="true" className={cn("hc-strip relative", className)}>
			{table.bands.map((band, i) => {
				const span = bandSpan(table, i);
				if (!span) return null;
				return (
					<span
						key={band.printedRange}
						className="hc-seg absolute inset-y-0"
						data-current={i === current || undefined}
						data-severity={band.severity}
						style={{
							left: `${span.from * 100}%`,
							width: `${(span.to - span.from) * 100}%`,
							backgroundColor: severityFill[band.severity],
						}}
					/>
				);
			})}
		</div>
	);
}

/**
 * The app's reading card at page size, below the hero. Drag the marker along a 70 to 95 °F scale:
 * the ground takes the category colour, and the name and guidance come from the chosen table.
 */
export function Dial({ table, tenths, onTable, onTenths, intro }: Props) {
	const sectionRef = useRef<HTMLElement>(null);
	const sliderId = useId();
	const hintId = useId();
	const headingId = useId();
	const rulerRef = useRef<HTMLDivElement>(null);
	const value = tenths / 10;
	const bandIndex = classifyIndex(table, value);
	const band = table.bands[bandIndex];
	const fill = severityFill[band.severity];
	const frac = (tenths - minTenths) / (maxTenths - minTenths);
	const t = themed(
		categoryTheme(band.severity),
		"hc-hero relative isolate overflow-clip text-app-text",
	);

	// Colour layers. A category change adds a layer that spreads from the marker.
	const nextLayer = useRef(1);
	const [layers, setLayers] = useState<Layer[]>([
		{ id: 0, fill, x: 0, y: 0, r: 0, wipe: false },
	]);
	const shownFill = useRef(fill);
	useEffect(() => {
		if (shownFill.current === fill) return;
		shownFill.current = fill;
		const section = sectionRef.current?.getBoundingClientRect();
		const ruler = rulerRef.current?.getBoundingClientRect();
		let x = 0;
		let y = 0;
		let r = 0;
		if (section && ruler) {
			x = ruler.left - section.left + frac * ruler.width;
			y = ruler.top - section.top + 16;
			r = Math.hypot(
				Math.max(x, section.width - x),
				Math.max(y, section.height - y),
			);
		}
		const id = nextLayer.current++;
		setLayers((ls) => [...ls.slice(-3), { id, fill, x, y, r, wipe: true }]);
	}, [fill, frac]);

	// When the dial scrolls into view the marker settles on its reading, like an instrument
	// switched on. Any input stops it.
	const introStopped = useRef(false);
	useEffect(() => {
		const section = sectionRef.current;
		if (!intro || !section) return;
		introStopped.current = false;
		let frame = 0;
		let start = 0;
		const tick = (now: number) => {
			if (introStopped.current) return;
			if (!start) start = now + 150;
			const progress = Math.min(1, Math.max(0, (now - start) / 1000));
			const eased = 1 - (1 - progress) ** 4;
			onTenths(Math.round(intro.from + (intro.to - intro.from) * eased));
			if (progress < 1) frame = requestAnimationFrame(tick);
		};
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				observer.disconnect();
				frame = requestAnimationFrame(tick);
			},
			{ rootMargin: "0px 0px -40% 0px" },
		);
		observer.observe(section);
		return () => {
			observer.disconnect();
			cancelAnimationFrame(frame);
		};
	}, [intro, onTenths]);

	// The marker glides when the value jumps (a table row), and tracks the finger when dragged.
	const [glide, setGlide] = useState(false);
	const glideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
	useEffect(() => () => clearTimeout(glideTimer.current), []);
	const jump = (next: number) => {
		introStopped.current = true;
		setGlide(true);
		clearTimeout(glideTimer.current);
		glideTimer.current = setTimeout(() => setGlide(false), 520);
		onTenths(clampTenths(next));
	};
	const drag = (next: number) => {
		introStopped.current = true;
		setGlide(false);
		onTenths(clampTenths(next));
	};

	const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		const up = event.key === "ArrowRight" || event.key === "ArrowUp";
		const down = event.key === "ArrowLeft" || event.key === "ArrowDown";
		let delta = 0;
		if (event.key === "PageUp") delta = 10;
		else if (event.key === "PageDown") delta = -10;
		else if (event.shiftKey && up) delta = 10;
		else if (event.shiftKey && down) delta = -10;
		if (!delta) return;
		event.preventDefault();
		drag(tenths + delta);
	};

	return (
		<section
			ref={sectionRef}
			id="dial"
			aria-labelledby={headingId}
			className={t.className}
			style={{ ...t.style, "--hc-frac": frac } as CSSProperties}
		>
			<div aria-hidden="true" className="absolute inset-0 -z-20">
				{layers.map((layer) => (
					<div
						key={layer.id}
						className="hc-layer absolute inset-0"
						data-wipe={layer.wipe || undefined}
						style={
							{
								backgroundColor: layer.fill,
								"--hc-x": `${layer.x}px`,
								"--hc-y": `${layer.y}px`,
								"--hc-r": `${layer.r}px`,
							} as CSSProperties
						}
						onAnimationEnd={() =>
							setLayers((ls) => ls.filter((l) => l.id >= layer.id))
						}
					/>
				))}
			</div>

			<div className="relative mx-auto max-w-app px-app-gutter py-app-section">
				{/* The field: five stripes, 5 °F each, in line with the scale below. */}
				<div
					aria-hidden="true"
					className="hc-stripes absolute inset-x-app-gutter inset-y-0 -z-10"
					data-dark={band.severity === "extreme" || undefined}
				/>

				<div className="grid gap-x-app-gap lg:grid-cols-12">
					<h2
						id={headingId}
						className="hc-h1 max-w-[20ch] text-balance font-app-display font-extrabold lg:col-span-7"
					>
						Check a reading against your heat table
					</h2>
					<p className="mt-5 max-w-[34rem] text-pretty text-app-lead lg:col-span-5 lg:mt-1">
						Drag the marker. The color, category and guidance come from the
						table you pick below.
					</p>

					{/* The reading */}
					<div className="mt-10 lg:col-span-7 lg:mt-12">
						<p className="hc-reading font-app-display">{formatTemp(value)}</p>
						<p className="hc-name mt-4 font-app-display text-app-title font-extrabold lg:mt-5">
							{band.name}
						</p>
						<p className="hc-label mt-1.5 text-app-body">
							{table.shortName}
							{band.name.includes(band.printedRange)
								? null
								: `, printed range ${band.printedRange} °F`}
						</p>
					</div>

					{/* The scale */}
					<div className="mt-8 lg:order-last lg:col-span-12 lg:mt-10">
						<div
							ref={rulerRef}
							className="hc-ruler relative"
							data-glide={glide || undefined}
						>
							<div aria-hidden="true" className="hc-ticks relative">
								{degrees.map((d) => (
									<span
										key={d}
										className="hc-tick absolute bottom-0"
										data-major={d % 5 === 0 || undefined}
										style={{
											left: `${((d - scaleMin) / (scaleMax - scaleMin)) * 100}%`,
										}}
									/>
								))}
							</div>
							<BandStrip table={table} current={bandIndex} className="h-4" />
							<div aria-hidden="true" className="hc-numbers relative">
								{degrees
									.filter((d) => d % 5 === 0)
									.map((d) => (
										<span
											key={d}
											className="hc-label absolute top-1.5 -translate-x-1/2 text-app-small font-semibold"
											style={{
												left: `${((d - scaleMin) / (scaleMax - scaleMin)) * 100}%`,
											}}
										>
											{d}
										</span>
									))}
							</div>
							<input
								id={sliderId}
								className="hc-range"
								type="range"
								min={scaleMin}
								max={scaleMax}
								step={0.1}
								value={value}
								aria-describedby={hintId}
								aria-valuetext={`${formatTemp(value)}, ${band.name}`}
								onChange={(event) =>
									drag(Number.parseFloat(event.target.value) * 10)
								}
								onKeyDown={onKeyDown}
							/>
							<div aria-hidden="true" className="hc-marker">
								<span className="hc-knob">
									<span className="hc-grip" />
								</span>
							</div>
						</div>
						<div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
							<div className="max-w-[38rem]">
								<label
									htmlFor={sliderId}
									className="font-app-display text-app-body font-bold"
								>
									Example WBGT reading, 70 to 95 °F
								</label>
								<p id={hintId} className="text-app-small">
									Drag the marker. The arrow keys move it 0.1 °F, and 1 °F with
									Shift held.
								</p>
							</div>
							<div className="flex gap-2">
								<button
									type="button"
									className="hc-button size-11"
									disabled={tenths <= minTenths}
									onClick={() => drag(tenths - 1)}
								>
									<MinusIcon aria-hidden="true" className="size-5" />
									<span className="sr-only">Lower the reading by 0.1 °F</span>
								</button>
								<button
									type="button"
									className="hc-button size-11"
									disabled={tenths >= maxTenths}
									onClick={() => drag(tenths + 1)}
								>
									<PlusIcon aria-hidden="true" className="size-5" />
									<span className="sr-only">Raise the reading by 0.1 °F</span>
								</button>
							</div>
						</div>
					</div>

					{/* What the table says for this reading. The hidden copies hold the tallest text's height. */}
					<div className="mt-9 border-t-2 border-current pt-5 lg:col-span-5 lg:mt-14">
						<h2 className="font-app-display text-app-body font-bold">
							What the table says
						</h2>
						<div className="mt-3 grid">
							{table.bands.map((b, i) =>
								i === bandIndex || !bandSpan(table, i) ? null : (
									<p
										key={b.printedRange}
										aria-hidden="true"
										className="hc-guidance invisible col-start-1 row-start-1 text-pretty"
									>
										{b.guidance}
									</p>
								),
							)}
							<p
								aria-live="polite"
								className="hc-guidance col-start-1 row-start-1 text-pretty"
							>
								{band.guidance}
							</p>
						</div>
					</div>
				</div>

				{/* Pick a table, and read it in full */}
				<div className="mt-app-stack grid gap-x-app-gap gap-y-app-stack border-t-2 border-current pt-app-stack lg:grid-cols-12">
					<fieldset className="min-w-0 lg:col-span-5">
						<legend className="font-app-display text-app-heading font-bold">
							Heat table
						</legend>
						<p className="mt-2 max-w-[30rem] text-app-body">
							Pick your school’s or association’s table. Bars show each table’s
							categories on one scale.
						</p>
						<div className="mt-5 grid">
							{tables.map((option) => (
								<label key={option.id} className="hc-option">
									<input
										type="radio"
										name="hc-table"
										className="hc-radio"
										value={option.id}
										checked={option.id === table.id}
										onChange={() => {
											introStopped.current = true;
											onTable(option.id);
										}}
									/>
									<span className="font-semibold">{option.shortName}</span>
									<BandStrip table={option} className="h-2.5" />
								</label>
							))}
						</div>
					</fieldset>

					<div className="min-w-0 lg:col-span-7">
						<h2 className="font-app-display text-app-heading font-bold">
							{table.title}
						</h2>
						<p className="mt-2 max-w-[38rem] text-app-body">{table.summary}</p>
						<ul className="hc-rows mt-5 border-b border-current/40">
							{table.bands.map((b, i) => {
								const span = bandSpan(table, i);
								const current = i === bandIndex;
								// A row sets the reading to the edge of its band: the coolest band's last value, the others' first.
								const target = span
									? b.minF !== null && b.minF >= scaleMin
										? b.minF * 10
										: (table.bands[i + 1]?.minF ?? scaleMax) * 10 - 1
									: null;
								const cells = (
									<>
										<span
											aria-hidden="true"
											className="hc-swatch"
											style={{ backgroundColor: severityFill[b.severity] }}
										/>
										<span className="hc-row-name font-semibold">{b.name}</span>
										<span className="hc-label justify-self-end tabular-nums">
											{b.name.includes(b.printedRange)
												? null
												: `${b.printedRange} °F`}
										</span>
										<span className="hc-label justify-self-end text-app-small">
											{current ? (
												<span className="hc-here">
													{formatTemp(value)}
													<span className="sr-only"> is in this row</span>
												</span>
											) : target === null ? (
												"Below this scale"
											) : (
												`Show ${formatTemp(target / 10)}`
											)}
										</span>
									</>
								);
								return (
									<li
										key={b.printedRange}
										className="border-t border-current/40"
									>
										{target === null ? (
											<div className="hc-row">{cells}</div>
										) : (
											<button
												type="button"
												className="hc-row hc-row-button"
												aria-current={current || undefined}
												onClick={() => jump(target)}
											>
												{cells}
											</button>
										)}
									</li>
								);
							})}
						</ul>
					</div>

					<div className="grid gap-x-app-gap gap-y-8 text-app-small md:grid-cols-3 lg:col-span-12">
						<div>
							<h3 className="font-app-display text-app-body font-bold">
								Source
							</h3>
							<p className="mt-2">{table.source.title}</p>
							<p className="mt-2">{table.source.publisher}</p>
							<p className="mt-2">
								<a className="hc-link" href={table.source.url} rel="noopener">
									Open the source
								</a>
							</p>
						</div>
						<div>
							<h3 className="font-app-display text-app-body font-bold">
								How the ranges are read
							</h3>
							<p className="mt-2">
								Values are rounded to 0.1 °F before HeatCheck compares them with
								a table.
							</p>
							<p className="mt-2">{table.source.boundaryNote}</p>
						</div>
						<div>
							<h3 className="font-app-display text-app-body font-bold">
								About the number
							</h3>
							<p className="mt-2">
								The slider on this page is an example. In the app, the number is
								a National Weather Service forecast for a 2.5 km area. Turf,
								shade and wind at your field can change it. Measure on site if
								your policy requires it.
							</p>
							<p className="mt-2">
								Always follow your school’s, association’s or employer’s heat
								policy. HeatCheck does not give medical advice.
							</p>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
