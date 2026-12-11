import { type CSSProperties, useRef } from "react";
import { cn } from "@/lib/utils";
import { shapePoints } from "./draw";
import {
	PLAYER_COLOR,
	SHAPES_BY_TIER,
	type Shape,
	shapeColor,
	TIER_SPEED,
	type Tier,
} from "./game";
import { useInView } from "./hooks";

type IconProps = {
	shape: Shape;
	/** Defaults to the shape's first colour in the app's classic theme. */
	color?: string;
	size?: number;
	className?: string;
};

/** One of the game's shapes, drawn from the same points the game draws. Decorative. */
export function ShapeIcon({ shape, color, size = 44, className }: IconProps) {
	const r = size / 2;
	const fill = color ?? shapeColor(shape, 0);
	return (
		<svg
			width={size}
			height={size}
			viewBox={`${-r} ${-r} ${size} ${size}`}
			aria-hidden="true"
			className={cn("shrink-0", className)}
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

/** The player: the green circle. */
export function PlayerIcon({ size = 44, className }: Omit<IconProps, "shape">) {
	return (
		<ShapeIcon
			shape="circle"
			color={PLAYER_COLOR}
			size={size}
			className={className}
		/>
	);
}

const times = (tier: Tier) =>
	String(Math.round((TIER_SPEED[tier] / TIER_SPEED.slow) * 100) / 100);

const lanes: { tier: Tier; title: string; body: string }[] = [
	{
		tier: "slow",
		title: "Slow",
		body: "Circles and hexagons move at the base speed.",
	},
	{
		tier: "medium",
		title: "Medium",
		body: `Squares and diamonds move ${times("medium")} times as fast.`,
	},
	{
		tier: "fast",
		title: "Fast",
		body: `Triangles and stars move ${times("fast")} times as fast.`,
	},
];

/**
 * How far each pair of shapes travels in the same time, from the app's three speeds. The
 * shapes run once when the lanes scroll into view, and rest where they finish.
 */
export function SpeedLanes({ className }: { className?: string }) {
	const ref = useRef<HTMLDivElement>(null);
	const inView = useInView(ref, 0.6);
	return (
		<div
			ref={ref}
			className={cn("ev-lanes grid gap-y-8", className)}
			data-run={inView || undefined}
		>
			{lanes.map(({ tier, title, body }) => (
				<div
					key={tier}
					className="grid items-center gap-x-app-gap gap-y-2 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]"
				>
					<div>
						<h4 className="font-app-display text-app-heading font-bold">
							{title}
						</h4>
						<p className="text-app-small text-app-muted">{body}</p>
					</div>
					<div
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
				</div>
			))}
		</div>
	);
}
