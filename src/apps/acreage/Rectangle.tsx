import { useEffect, useState } from "react";
import { formatNumber } from "./geometry";
import init from "./rectangle.wasm?init";

const core = init().catch(() => null);

export default function Rectangle() {
	const [length, setLength] = useState("330");
	const [width, setWidth] = useState("132");
	const [wasm, setWasm] = useState<WebAssembly.Instance | null>();
	useEffect(() => {
		void core.then(setWasm);
	}, []);
	const l = Number(length);
	const w = Number(width);
	const acres = wasm?.exports.acres as
		| ((length: number, width: number) => number)
		| undefined;
	const area = acres?.(l, w);
	const valid =
		l > 0 &&
		w > 0 &&
		area !== undefined &&
		area > 0 &&
		Number.isFinite(l * w) &&
		Number.isFinite(2 * (l + w));
	const scale = valid ? Math.min(212 / l, 132 / w) : 0;
	const x = l * scale;
	const y = w * scale;
	return (
		<div className="grid items-center gap-5 rounded-app bg-app-surface p-5 sm:grid-cols-[1fr_38%] sm:p-8">
			<div className="min-w-0">
				<div className="grid grid-cols-2 gap-4">
					{(
						[
							["Length", length, setLength],
							["Width", width, setWidth],
						] as const
					).map(([label, value, set]) => (
						<label key={label} className="font-semibold">
							{label} (ft)
							<input
								className="mt-2 w-full rounded-app-sm border border-app-muted bg-app-bg px-3 py-2 text-xl tabular-nums focus:outline-app-accent"
								type="number"
								inputMode="decimal"
								step="any"
								min="0"
								required
								value={value}
								onChange={(event) => set(event.target.value)}
							/>
						</label>
					))}
				</div>
				<output
					className="mt-6 block min-h-28 wrap-anywhere tabular-nums"
					aria-live="polite"
				>
					{wasm === undefined ? (
						"Loading calculator…"
					) : !wasm ? (
						"Could not load the calculator. Reload this page."
					) : !valid ? (
						"Enter valid lengths above zero in feet."
					) : (
						<>
							<strong className="block font-app-display text-3xl sm:text-4xl">
								{area < 0.001 ? "<0.001" : formatNumber(area, true)}{" "}
								{area === 1 ? "acre" : "acres"}
							</strong>
							<span className="mt-2 block">
								{formatNumber(l * w, false)} square feet
							</span>
							<span>Perimeter: {formatNumber(2 * (l + w), false)} ft</span>
						</>
					)}
				</output>
			</div>
			<svg
				aria-hidden="true"
				viewBox="-120 -80 240 160"
				className="mx-auto w-full max-w-72 text-app-accent"
			>
				<defs>
					<pattern
						id="furrows"
						width="7"
						height="7"
						patternUnits="userSpaceOnUse"
						patternTransform="rotate(32)"
					>
						<path
							d="M0 0V7"
							stroke="currentColor"
							strokeWidth="4"
							opacity=".4"
						/>
					</pattern>
				</defs>
				{valid && (
					<>
						<rect
							x={-x / 2}
							y={-y / 2}
							width={x}
							height={y}
							fill="url(#furrows)"
							stroke="currentColor"
							strokeWidth="2"
						/>
						{[-x / 2, x / 2].flatMap((cx) =>
							[-y / 2, y / 2].map((cy) => (
								<circle
									key={`${cx}:${cy}`}
									cx={cx}
									cy={cy}
									r="4"
									fill="currentColor"
									stroke="var(--app-bg)"
								/>
							)),
						)}
					</>
				)}
			</svg>
		</div>
	);
}
