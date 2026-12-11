/**
 * The land in the hero is a drawing, made here. It is no real place and uses no map imagery.
 * Coordinates are feet on the ground: x runs east, y runs south, and the origin sits in the
 * middle of the pasture the demo opens on. Terrain.tsx paints it. One grid square is 100 ft.
 */
import type { Pt } from "./geometry";

export const GRID_FT = 100;

/** The colours of the land. theme.ts takes the page's section palettes from the same fields. */
export const ground = {
	corn: "#1d4631",
	cornRow: "#193e2b",
	pasture: "#7aa34d",
	pastureLight: "#8db35a",
	pastureDark: "#699244",
	soy: "#8dab54",
	soyRow: "#7f9d49",
	hay: "#3c7850",
	hayRow: "#5a9263",
	wheat: "#dcb150",
	wheatRow: "#cb9d3d",
	soil: "#5a4130",
	soilRow: "#4b3527",
	verge: "#56793f",
	gravel: "#d8cfb7",
	track: "#c5ba9e",
	bank: "#3c6a41",
	water: "#2a6875",
	waterLight: "#4a8c96",
	lawn: "#7a9d57",
	shadow: "#08170f",
	tree: ["#163a27", "#1d482f", "#275837"],
	treeLight: ["#23533a", "#2c6142", "#3a724b"],
	tape: "#ff7a1a",
} as const;

/** The pasture the page measures first: north fence, creek side, road frontage, west fence. */
export const demoParcel: Pt[] = [
	{ x: -430, y: -400 },
	{ x: 330, y: -400 },
	{ x: 215, y: 130 },
	{ x: 310, y: 430 },
	{ x: -430, y: 430 },
];

/** What the view keeps in frame. */
export const parcelBounds = { minX: -430, maxX: 330, minY: -400, maxY: 430 };

/** The county road along the south side of the pasture, and the one running north. */
export const road = { y0: 430, y1: 510, x0: 960, x1: 1040 };

// ---- Creek -------------------------------------------------------------------------------------

const creekControl: Pt[] = [
	{ x: 860, y: -2400 },
	{ x: 760, y: -1750 },
	{ x: 690, y: -1350 },
	{ x: 610, y: -1020 },
	{ x: 640, y: -780 },
	{ x: 520, y: -570 },
	{ x: 442, y: -400 },
	{ x: 398, y: -150 },
	{ x: 322, y: 130 },
	{ x: 372, y: 300 },
	{ x: 412, y: 470 },
	{ x: 470, y: 650 },
	{ x: 390, y: 900 },
	{ x: 470, y: 1220 },
	{ x: 430, y: 1700 },
	{ x: 450, y: 2400 },
];

/** Catmull-Rom through the control points, as a polyline. */
function spline(points: Pt[], steps: number): Pt[] {
	const out: Pt[] = [];
	for (let i = 1; i < points.length - 2; i++) {
		const [p0, p1, p2, p3] = [
			points[i - 1],
			points[i],
			points[i + 1],
			points[i + 2],
		];
		for (let s = 0; s < steps; s++) {
			const t = s / steps;
			const t2 = t * t;
			const t3 = t2 * t;
			const f = (a: number, b: number, c: number, d: number) =>
				0.5 *
				(2 * b +
					(-a + c) * t +
					(2 * a - 5 * b + 4 * c - d) * t2 +
					(-a + 3 * b - 3 * c + d) * t3);
			out.push({
				x: f(p0.x, p1.x, p2.x, p3.x),
				y: f(p0.y, p1.y, p2.y, p3.y),
			});
		}
	}
	out.push(points[points.length - 2]);
	return out;
}

export const creek: Pt[] = spline(creekControl, 14);

export const pathOf = (points: Pt[], close = false) =>
	`${points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("")}${close ? "Z" : ""}`;

/** A field that runs from the creek east to `xEast`, between two fence lines. */
export function eastOfCreek(
	yNorth: number,
	ySouth: number,
	xEast: number,
): Pt[] {
	const bank = creek.filter((p) => p.y >= yNorth - 40 && p.y <= ySouth + 40);
	return [
		...bank.map((p) => ({
			x: p.x,
			y: Math.min(Math.max(p.y, yNorth), ySouth),
		})),
		{ x: xEast, y: ySouth },
		{ x: xEast, y: yNorth },
	];
}

// ---- Trees -------------------------------------------------------------------------------------

export type Tree = { x: number; y: number; r: number; tone: 0 | 1 | 2 };

/** Small seeded generator, so the woods are the same on every load. */
function mulberry(seed: number) {
	let a = seed;
	return () => {
		a += 0x6d2b79f5;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function growTrees(): Tree[] {
	const random = mulberry(1862);
	const trees: Tree[] = [];
	const tone = () => Math.floor(random() * 3) as 0 | 1 | 2;
	const onRoad = (p: Pt, r: number) =>
		(p.y + r > road.y0 + 14 && p.y - r < road.y1 - 14) ||
		(p.x + r > road.x0 + 14 && p.x - r < road.x1 - 14);

	// Timber along the creek.
	for (let i = 1; i < creek.length; i++) {
		const a = creek[i - 1];
		const b = creek[i];
		const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
		const normal = { x: -(b.y - a.y) / length, y: (b.x - a.x) / length };
		const count = 1 + Math.floor(random() * 2.4);
		for (let k = 0; k < count; k++) {
			const side = random() < 0.5 ? -1 : 1;
			const off = side * (12 + random() ** 1.5 * 68);
			const along = random();
			const r = 13 + random() * 17;
			const p = {
				x: a.x + (b.x - a.x) * along + normal.x * off,
				y: a.y + (b.y - a.y) * along + normal.y * off,
			};
			if (!onRoad(p, r)) trees.push({ ...p, r, tone: tone() });
		}
	}

	// Windbreak on the west and south sides of the farmstead.
	for (let y = 540; y <= 912; y += 27)
		for (const x of [-388, -360])
			trees.push({
				x: x + random() * 6,
				y: y + (x === -360 ? 13 : 0) + random() * 5,
				r: 13 + random() * 4,
				tone: tone(),
			});
	for (let x = -330; x <= 150; x += 29)
		trees.push({
			x: x + random() * 6,
			y: 906 + random() * 6,
			r: 13 + random() * 4,
			tone: tone(),
		});

	// Yard trees, an old fence row, and the oaks in the pasture.
	const singles: [number, number, number][] = [
		[-322, 560, 20],
		[-246, 664, 17],
		[112, 560, 19],
		[-470, -418, 20],
		[-505, -396, 15],
		[-538, -421, 18],
		[-580, -400, 14],
		[-626, -415, 17],
		[60, -190, 30],
		[96, -160, 19],
		[-300, -290, 22],
		[-52, 300, 21],
		[-20, 322, 15],
		[262, 560, 22],
		[300, 640, 17],
		[236, 760, 20],
	];
	for (const [x, y, r] of singles) trees.push({ x, y, r, tone: tone() });

	return trees.sort((p, q) => p.y - q.y);
}

export const trees: Tree[] = growTrees();

// ---- Farmstead ---------------------------------------------------------------------------------

export type Roof = {
	x: number;
	y: number;
	w: number;
	h: number;
	/** Which way the ridge runs. The lit half faces north or west. */
	ridge: "ew" | "ns";
	light: string;
	dark: string;
};

export const roofs: Roof[] = [
	// House and garage
	{
		x: -296,
		y: 584,
		w: 64,
		h: 44,
		ridge: "ew",
		light: "#b9b4a6",
		dark: "#8f8a7d",
	},
	{
		x: -218,
		y: 596,
		w: 32,
		h: 30,
		ridge: "ns",
		light: "#aaa698",
		dark: "#858072",
	},
	// Machine shed
	{
		x: 0,
		y: 590,
		w: 136,
		h: 62,
		ridge: "ew",
		light: "#dfe2e0",
		dark: "#b4b9b8",
	},
	// Barn
	{
		x: -44,
		y: 742,
		w: 58,
		h: 104,
		ridge: "ns",
		light: "#a8503c",
		dark: "#7c3526",
	},
	// Loafing shed
	{
		x: 70,
		y: 800,
		w: 84,
		h: 34,
		ridge: "ew",
		light: "#c9ccca",
		dark: "#a2a7a6",
	},
];

export const bins: { x: number; y: number; r: number }[] = [
	{ x: -214, y: 786, r: 23 },
	{ x: -160, y: 796, r: 23 },
	{ x: -190, y: 846, r: 29 },
	{ x: -126, y: 846, r: 15 },
];

/** Round bales left in the stubble east of the road. */
export const bales: Pt[] = (() => {
	const random = mulberry(77);
	const out: Pt[] = [];
	for (let i = 0; i < 46; i++)
		out.push({
			x: 1090 + random() * 1300,
			y: -1500 + random() * 1880,
		});
	return out;
})();
