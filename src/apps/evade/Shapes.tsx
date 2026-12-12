import { type CSSProperties, useRef } from "react";
import { shapePoints } from "./draw";
import { SHAPES_BY_TIER, type Shape, shapeColor, TIER_SPEED } from "./game";
import { useInView } from "./hooks";

function ShapeIcon({ shape }: { shape: Shape }) {
	const size = 44;
	const r = size / 2;
	const fill = shapeColor(shape, 0);
	return (
		<svg
			width={size}
			height={size}
			viewBox={`${-r} ${-r} ${size} ${size}`}
			aria-hidden="true"
			className="shrink-0"
		>
			{shape === "circle" ? (
				<circle r={r - 1} fill={fill} />
			) : (
				<polygon
					points={shapePoints(shape, r)
						.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`)
						.join(" ")}
					fill={fill}
				/>
			)}
		</svg>
	);
}

/**
 * How far each pair of shapes travels in the same time, from the app's three speeds. The
 * shapes run once when the lanes scroll into view, and rest where they finish.
 */
export function SpeedLanes() {
	const ref = useRef<HTMLDivElement>(null);
	const inView = useInView(ref, 0.6);
	return (
		<div
			ref={ref}
			className="ev-lanes grid gap-y-8"
			aria-hidden="true"
			data-run={inView || undefined}
		>
			{(["slow", "medium", "fast"] as const).map((tier) => (
				<div
					key={tier}
					className="ev-lane-track"
					style={
						{ "--reach": TIER_SPEED[tier] / TIER_SPEED.fast } as CSSProperties
					}
				>
					<div className="ev-lane-line" />
					<div className="ev-lane-runner">
						{SHAPES_BY_TIER[tier].map((shape) => (
							<ShapeIcon key={shape} shape={shape} />
						))}
					</div>
				</div>
			))}
		</div>
	);
}
