import { type PointerEvent, useId, useState } from "react";
import { cardinal, coneWidth, covers, scentLine } from "./rules";

const DEER = 0;

function point(bearing: number, radius: number): [number, number] {
	const rad = ((bearing - 90) * Math.PI) / 180;
	return [160 + Math.cos(rad) * radius, 150 + Math.sin(rad) * radius];
}

/** Drag the wind. The cone and the Good or Bad call use windhold_core. */
export function WindDial() {
	const [from, setFrom] = useState(315);
	const [speed, setSpeed] = useState(7);
	const [gust, setGust] = useState(7);
	const speedId = useId();
	const gustId = useId();
	const gustMin = Math.max(1, Math.round(speed));
	const gustValue = Math.max(gust, speed);
	const bad = speed > 0 && covers(from, speed, gustValue, DEER);
	const width = speed > 0 ? coneWidth(speed, gustValue) : 0;
	const reach = 28 + speed * 4.2;
	const cone =
		speed > 0
			? [
					[160, 150],
					...Array.from({ length: 13 }, (_, i) =>
						point(from + 180 - width + (width * 2 * i) / 12, reach),
					),
				]
			: [];
	const downwind = (from + 180) % 360;
	const [hx, hy] = point(downwind, 118);

	function setFromEvent(event: PointerEvent<HTMLDivElement>) {
		const rect = event.currentTarget.getBoundingClientRect();
		const x = ((event.clientX - rect.left) / rect.width) * 320 - 160;
		const y = ((event.clientY - rect.top) / rect.height) * 300 - 150;
		const deg = (Math.atan2(y, x) * 180) / Math.PI + 90;
		const scent = Math.round(((deg % 360) + 360) % 360);
		setFrom((scent + 180) % 360);
	}

	function nudge(delta: number) {
		setFrom((value) => (value + delta + 360) % 360);
	}

	return (
		<div className="wh-dial">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<p
					className={`rounded-app px-3 py-2 font-app-display text-app-heading font-bold ${bad ? "wh-bad" : speed > 0 ? "wh-good" : "bg-app-surface"}`}
				>
					{speed > 0 ? (bad ? "Bad" : "Good") : "No wind"}
				</p>
				<p className="max-w-[28rem] text-app-body">{scentLine(from)}</p>
			</div>
			<div
				className="mx-auto mt-4 w-full max-w-[28rem] touch-none"
				role="slider"
				aria-label="Wind direction"
				aria-valuemin={0}
				aria-valuemax={359}
				aria-valuenow={from}
				aria-valuetext={`${Math.round(from)} degrees, from the ${cardinal(from)}`}
				tabIndex={0}
				onPointerDown={(event) => {
					event.currentTarget.setPointerCapture(event.pointerId);
					setFromEvent(event);
				}}
				onPointerMove={(event) => {
					if (event.currentTarget.hasPointerCapture(event.pointerId))
						setFromEvent(event);
				}}
				onKeyDown={(event) => {
					if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
						event.preventDefault();
						nudge(-15);
					}
					if (event.key === "ArrowRight" || event.key === "ArrowUp") {
						event.preventDefault();
						nudge(15);
					}
				}}
			>
				<svg className="w-full" viewBox="0 0 320 300" aria-hidden="true">
					<rect width="320" height="300" rx="16" className="wh-ground" />
					<path
						d={`M160 150 L${point(DEER - 20, 90).join(" ")} A90 90 0 0 1 ${point(DEER + 20, 90).join(" ")} Z`}
						className="wh-deer"
					/>
					<text x="160" y="42" textAnchor="middle" className="wh-label">
						Deer side
					</text>
					{cone.length > 0 && (
						<polygon
							points={cone.map((p) => p.join(",")).join(" ")}
							className={bad ? "wh-cone-bad" : "wh-cone-good"}
						/>
					)}
					<line
						x1="160"
						y1="150"
						x2={point(180, 96)[0]}
						y2={point(180, 96)[1]}
						className="wh-walk"
					/>
					<text x="160" y="268" textAnchor="middle" className="wh-label">
						Walk in
					</text>
					<circle cx="160" cy="150" r="8" className="wh-stand" />
					<circle cx={hx} cy={hy} r="12" className="wh-handle" />
				</svg>
			</div>
			<div className="mt-4 grid gap-4 sm:grid-cols-2">
				<label htmlFor={speedId}>
					<span className="text-app-body font-semibold">Wind {speed} mph</span>
					<input
						id={speedId}
						className="mt-2 h-11 w-full accent-[var(--app-accent)]"
						type="range"
						min={0}
						max={20}
						step={1}
						value={speed}
						onChange={(event) => {
							const next = Number(event.target.value);
							setSpeed(next);
							setGust((value) => Math.max(value, next));
						}}
					/>
				</label>
				<label htmlFor={gustId}>
					<span className="text-app-body font-semibold">
						Gusts {Math.round(gustValue)} mph
					</span>
					<input
						id={gustId}
						className="mt-2 h-11 w-full accent-[var(--app-accent)]"
						type="range"
						min={gustMin}
						max={30}
						step={1}
						value={gustValue}
						disabled={speed === 0}
						onChange={(event) => setGust(Number(event.target.value))}
					/>
				</label>
			</div>
			<div className="mt-4 flex flex-wrap gap-3">
				<button
					type="button"
					className="wh-preset"
					onClick={() => {
						setFrom(315);
						setSpeed(7);
						setGust(7);
					}}
				>
					Morning sample, 7 mph from the northwest
				</button>
				<button
					type="button"
					className="wh-preset"
					onClick={() => {
						setFrom(200);
						setSpeed(5);
						setGust(9);
					}}
				>
					Evening sample, gusty from the south
				</button>
			</div>
		</div>
	);
}
