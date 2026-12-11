/**
 * The maths behind the hero demo. The land on the page is a flat drawing with a stated scale
 * (one grid square = 100 ft), so a shape on it is a planar polygon in feet.
 *
 * Everything here follows the app (~/Web/apps/acreage/App):
 * - Figures: same fields and rules as Model/Measurement.swift `Figures` in area mode.
 * - Crossing sides: ports of Geo/PolygonTools.swift (firstCrossing, simpleLoops, enclosedArea,
 *   untangled). The app runs those on a local planar grid too.
 * - Units and number formatting: Geo/Units.swift.
 *
 * The one difference: the app's points are latitude and longitude, so it measures on the WGS84
 * ellipsoid (Geo/Geodesy.swift). Here the points are already planar feet, so area is the
 * shoelace formula and a side is a straight line. geometry.check.ts runs the app's own
 * ellipsoid method on the same shapes and shows the two agree at field scale.
 */

/** A point on the drawing in feet. x runs east, y runs south. */
export type Pt = { x: number; y: number };

export const FT = 0.3048; // metres in an international foot
export const SQFT = FT * FT; // 0.09290304 m²

// ---- Area and length -------------------------------------------------------------------------

/** Signed shoelace area in the units of the points, squared. The ring is implicitly closed. */
export function signedArea(ring: Pt[]): number {
	if (ring.length < 3) return 0;
	let sum = 0;
	for (let i = 0; i < ring.length; i++) {
		const a = ring[i];
		const b = ring[(i + 1) % ring.length];
		sum += a.x * b.y - b.x * a.y;
	}
	return sum / 2;
}

export const ringArea = (ring: Pt[]) => Math.abs(signedArea(ring));

export const distance = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);

// ---- Crossing sides (ports of PolygonTools.swift) ----------------------------------------------

const cross = (a: Pt, b: Pt) => a.x * b.y - a.y * b.x;
const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });

/**
 * Proper crossing of segments p1-p2 and q1-q2. Touching at endpoints does not count.
 * Returns the parameter t along p1-p2 where they cross.
 */
export function crossing(p1: Pt, p2: Pt, q1: Pt, q2: Pt): number | null {
	const r = sub(p2, p1);
	const s = sub(q2, q1);
	const denom = cross(r, s);
	if (Math.abs(denom) <= 1e-12) return null; // parallel or collinear
	const qp = sub(q1, p1);
	const t = cross(qp, s) / denom;
	const u = cross(qp, r) / denom;
	const eps = 1e-9;
	if (t > eps && t < 1 - eps && u > eps && u < 1 - eps) return t;
	return null;
}

/** First pair of non-adjacent ring edges that cross (i < j). Edge i runs from point i to i+1. */
export function firstCrossing(
	ring: Pt[],
): { i: number; j: number; t: number } | null {
	const n = ring.length;
	if (n < 4) return null;
	for (let i = 0; i < n - 2; i++) {
		for (let j = i + 2; j < n; j++) {
			if (i === 0 && j === n - 1) continue; // adjacent through the closing edge
			const t = crossing(
				ring[i],
				ring[(i + 1) % n],
				ring[j],
				ring[(j + 1) % n],
			);
			if (t != null) return { i, j, t };
		}
	}
	return null;
}

export const isSelfIntersecting = (ring: Pt[]) => firstCrossing(ring) != null;

/** Splits a self-intersecting ring at its crossings into simple loops. */
export function simpleLoops(ring: Pt[]): Pt[][] {
	if (ring.length < 4) return [ring];
	const pending: Pt[][] = [ring];
	const done: Pt[][] = [];
	let guard = 0;
	while (pending.length > 0) {
		const loop = pending.pop() as Pt[];
		guard += 1;
		const hit = guard < 500 ? firstCrossing(loop) : null;
		if (!hit) {
			done.push(loop);
			continue;
		}
		const { i, j, t } = hit;
		const n = loop.length;
		const p = loop[i];
		const q = loop[(i + 1) % n];
		const x: Pt = { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
		// Loop A: x, i+1 … j.  Loop B: x, j+1 … i (wrapping).
		const a = [x, ...loop.slice(i + 1, j + 1)];
		const b = [x];
		let k = (j + 1) % n;
		while (true) {
			b.push(loop[k]);
			if (k === i) break;
			k = (k + 1) % n;
		}
		pending.push(a, b);
	}
	return done.filter((loop) => loop.length >= 3);
}

/** Area enclosed by the ring. For a ring whose sides cross this is the sum of its lobes. */
export function enclosedArea(ring: Pt[]): number {
	if (ring.length < 3) return 0;
	return simpleLoops(ring).reduce((sum, loop) => sum + ringArea(loop), 0);
}

/** Reorders the points so that no two sides cross (2-opt). Keeps the first point first. */
export function untangled(ring: Pt[]): Pt[] {
	if (ring.length < 4) return ring;
	const pts = ring.slice();
	let iterations = 0;
	let hit = firstCrossing(pts);
	while (hit && iterations < 10_000) {
		iterations += 1;
		// Edges (i, i+1) and (j, j+1) cross: reverse i+1 … j.
		const { i, j } = hit;
		const middle = pts.slice(i + 1, j + 1).reverse();
		pts.splice(i + 1, middle.length, ...middle);
		hit = firstCrossing(pts);
	}
	return pts;
}

// ---- Figures (Measurement.swift, area mode) ----------------------------------------------------

export type Figures = {
	pointCount: number;
	/** Square metres. Zero until there are three points. */
	area: number;
	/** Metres. Perimeter of the closed ring, or the one side when there are two points. */
	length: number;
	/** Each side in metres, in order. Includes the closing side from three points on. */
	sides: number[];
	selfIntersecting: boolean;
	hasArea: boolean;
};

/** Everything the readout shows about a shape drawn in feet. */
export function figures(points: Pt[]): Figures {
	const n = points.length;
	const sides: number[] = [];
	if (n >= 2) {
		for (let i = 0; i < n - 1; i++)
			sides.push(distance(points[i], points[i + 1]) * FT);
		if (n >= 3) sides.push(distance(points[n - 1], points[0]) * FT);
	}
	const hasArea = n >= 3;
	const selfIntersecting = n >= 4 && isSelfIntersecting(points);
	const areaFt2 = !hasArea
		? 0
		: selfIntersecting
			? enclosedArea(points)
			: ringArea(points);
	return {
		pointCount: n,
		area: areaFt2 * SQFT,
		length: sides.reduce((sum, side) => sum + side, 0),
		sides,
		selfIntersecting,
		hasArea,
	};
}

// ---- Units (Units.swift) -------------------------------------------------------------------------

export type AreaUnit = "acres" | "hectares" | "squareFeet" | "squareMetres";
export type LengthUnit = "feet" | "metres" | "miles" | "kilometres";

export const areaUnits: Record<
	AreaUnit,
	{ squareMetres: number; symbol: string; spoken: string; small: boolean }
> = {
	acres: {
		squareMetres: 4_046.856_422_4,
		symbol: "ac",
		spoken: "acres",
		small: true,
	},
	hectares: {
		squareMetres: 10_000,
		symbol: "ha",
		spoken: "hectares",
		small: true,
	},
	squareFeet: {
		squareMetres: 0.092_903_04,
		symbol: "ft²",
		spoken: "square feet",
		small: false,
	},
	squareMetres: {
		squareMetres: 1,
		symbol: "m²",
		spoken: "square meters",
		small: false,
	},
};

export const lengthUnits: Record<
	LengthUnit,
	{ metres: number; symbol: string; spoken: string; small: boolean }
> = {
	feet: { metres: 0.3048, symbol: "ft", spoken: "feet", small: false },
	metres: { metres: 1, symbol: "m", spoken: "meters", small: false },
	miles: { metres: 1_609.344, symbol: "mi", spoken: "miles", small: true },
	kilometres: {
		metres: 1_000,
		symbol: "km",
		spoken: "kilometers",
		small: true,
	},
};

export const areaOrder: AreaUnit[] = [
	"acres",
	"hectares",
	"squareFeet",
	"squareMetres",
];
export const lengthOrder: LengthUnit[] = [
	"feet",
	"metres",
	"miles",
	"kilometres",
];

export const nextArea = (unit: AreaUnit) =>
	areaOrder[(areaOrder.indexOf(unit) + 1) % areaOrder.length];
export const nextLength = (unit: LengthUnit) =>
	lengthOrder[(lengthOrder.indexOf(unit) + 1) % lengthOrder.length];

/** Side labels: whole feet or metres read better than fractions of a mile. */
export const labelUnit = (unit: LengthUnit): LengthUnit =>
	unit === "miles" ? "feet" : unit === "kilometres" ? "metres" : unit;

export const areaValue = (m2: number, unit: AreaUnit) =>
	m2 / areaUnits[unit].squareMetres;
export const lengthValue = (m: number, unit: LengthUnit) =>
	m / lengthUnits[unit].metres;

/**
 * Formatting.number in Units.swift. Big units (acres, hectares, miles, km) keep a few decimals.
 * Small units are whole numbers from 10 up.
 */
export function formatNumber(value: number, small: boolean): string {
	const v = Math.abs(value);
	const digits = small
		? v === 0
			? 0
			: v < 10
				? 3
				: v < 1000
					? 2
					: 1
		: v < 10 && value !== 0
			? 1
			: 0;
	return value.toLocaleString("en-US", {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits,
	});
}

export const formatArea = (m2: number, unit: AreaUnit) =>
	`${formatNumber(areaValue(m2, unit), areaUnits[unit].small)} ${areaUnits[unit].symbol}`;

export const formatLength = (m: number, unit: LengthUnit) =>
	`${formatNumber(lengthValue(m, unit), lengthUnits[unit].small)} ${lengthUnits[unit].symbol}`;
