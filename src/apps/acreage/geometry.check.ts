/**
 * Scripted check for the hero demo's maths. Run it with:
 *
 *   bun src/apps/acreage/geometry.check.ts
 *
 * It checks geometry.ts against textbook values, against the values in the app's own unit
 * tests where they apply to a flat drawing (Tests/GeodesyTests.swift, PolygonToolsTests.swift),
 * and against a port of the app's ellipsoid method (Geo/Geodesy.swift) run on the same shapes
 * placed at 42.0672, -93.5459. Nothing here ships to the browser.
 */
import {
	areaValue,
	distance,
	enclosedArea,
	FT,
	figures,
	formatArea,
	formatLength,
	isSelfIntersecting,
	lengthValue,
	type Pt,
	ringArea,
	signedArea,
	simpleLoops,
	untangled,
} from "./geometry";
import { demoParcel } from "./land";

let failed = 0;
let passed = 0;

function near(
	name: string,
	actual: number,
	expected: number,
	accuracy: number,
) {
	const ok = Math.abs(actual - expected) <= accuracy;
	if (ok) passed += 1;
	else failed += 1;
	console.log(
		`${ok ? "ok  " : "FAIL"} ${name}: ${actual} (expected ${expected} ± ${accuracy})`,
	);
}

function same(name: string, actual: unknown, expected: unknown) {
	const ok = JSON.stringify(actual) === JSON.stringify(expected);
	if (ok) passed += 1;
	else failed += 1;
	console.log(
		`${ok ? "ok  " : "FAIL"} ${name}: ${JSON.stringify(actual)}${ok ? "" : ` (expected ${JSON.stringify(expected)})`}`,
	);
}

const rect = (w: number, h: number, x = 0, y = 0): Pt[] => [
	{ x, y },
	{ x: x + w, y },
	{ x: x + w, y: y + h },
	{ x, y: y + h },
];
const acres = (ring: Pt[]) => areaValue(figures(ring).area, "acres");
const feet = (ring: Pt[]) => lengthValue(figures(ring).length, "feet");

// ---- Textbook shapes ---------------------------------------------------------------------------

// One acre is defined as a furlong by a chain: 660 ft × 66 ft = 43,560 ft².
near("660 ft × 66 ft is 1 acre", acres(rect(660, 66)), 1, 1e-12);
near("660 ft × 66 ft is 43,560 ft²", ringArea(rect(660, 66)), 43_560, 1e-9);
near("660 ft × 66 ft perimeter", feet(rect(660, 66)), 1_452, 1e-9);
same(
	"660 ft × 66 ft reads",
	formatArea(figures(rect(660, 66)).area, "acres"),
	"1.000 ac",
);

// A quarter-quarter section, "a forty": 1,320 ft square.
near("1,320 ft square is 40 acres", acres(rect(1320, 1320)), 40, 1e-10);
near(
	"1,320 ft square in hectares",
	areaValue(figures(rect(1320, 1320)).area, "hectares"),
	16.187_425_689_6,
	1e-9,
);
near(
	"1,320 ft square perimeter is 1 mile",
	lengthValue(figures(rect(1320, 1320)).length, "miles"),
	1,
	1e-12,
);

// 3-4-5 triangle.
const triangle: Pt[] = [
	{ x: 0, y: 0 },
	{ x: 300, y: 0 },
	{ x: 0, y: 400 },
];
near("300-400-500 ft triangle area", ringArea(triangle), 60_000, 1e-9);
near("300-400-500 ft triangle perimeter", feet(triangle), 1_200, 1e-9);

// An L: a 400 × 300 block with a 150 × 100 bite out of one corner.
const ell: Pt[] = [
	{ x: 0, y: 0 },
	{ x: 400, y: 0 },
	{ x: 400, y: 200 },
	{ x: 250, y: 200 },
	{ x: 250, y: 300 },
	{ x: 0, y: 300 },
];
near("L shape area", ringArea(ell), 400 * 300 - 150 * 100, 1e-9);
near("L shape perimeter", feet(ell), 1_400, 1e-9);

// Moving a shape or tapping it in the other direction changes nothing.
near("translation", ringArea(rect(660, 66, -1234.5, 987.25)), 43_560, 1e-6);
near("rotation", ringArea(rotate(rect(660, 66), 0.6)), 43_560, 1e-6);

// ---- Values from the app's GeodesyTests.swift --------------------------------------------------

// testHundredMetreSquareAtManyLatitudes: 10,000 m² and 400 m.
const hundredMetres = rect(100 / FT, 100 / FT);
near("100 m square area (m²)", figures(hundredMetres).area, 10_000, 0.01);
near("100 m square perimeter (m)", figures(hundredMetres).length, 400, 0.01);

// testOneAcreSquare: side = sqrt(4,046.8564224 m²) = 63.6149 m = 208.71 ft.
const acreSide = Math.sqrt(4_046.856_422_4) / FT;
near("one-acre square", acres(rect(acreSide, acreSide)), 1, 1e-6);
near("one-acre square side in feet", acreSide, 208.71, 0.005);

// testOneMileSectionIs640Acres.
near("one-mile section", acres(rect(5280, 5280)), 640, 0.01);
near(
	"one-mile section perimeter (mi)",
	lengthValue(figures(rect(5280, 5280)).length, "miles"),
	4,
	1e-5,
);

// testOrientationSign.
const ccw = rect(100, 100);
same(
	"orientation flips the sign",
	Math.sign(signedArea(ccw)) === -Math.sign(signedArea(ccw.slice().reverse())),
	true,
);
near(
	"orientation keeps the area",
	ringArea(ccw.slice().reverse()),
	ringArea(ccw),
	1e-6,
);

// testDegenerateInputs.
same("no points", [figures([]).area, figures([]).length], [0, 0]);
same("one point", figures([{ x: 1, y: 1 }]).length, 0);
near("two points: area", figures(rect(100, 0).slice(0, 2)).area, 0, 0);
near(
	"two points: length is the one side",
	feet(rect(100, 0).slice(0, 2)),
	100,
	1e-9,
);
near(
	"three identical points",
	ringArea([
		{ x: 1, y: 1 },
		{ x: 1, y: 1 },
		{ x: 1, y: 1 },
	]),
	0,
	1e-9,
);

// ---- Values from the app's PolygonToolsTests.swift ---------------------------------------------

const [a, b, c, d] = rect(300, 300);
same(
	"simple ring is not self-intersecting",
	[isSelfIntersecting([a, b, c, d]), isSelfIntersecting([a, b, c])],
	[false, false],
);

// testBowTieIsDetected, testBowTieAreaIsSumOfLobesNotTheirDifference.
const bowtie = [a, c, b, d];
same("bow tie is detected", isSelfIntersecting(bowtie), true);
near("bow tie: the signed formula cancels", ringArea(bowtie), 0, 1e-6);
same("bow tie has two lobes", simpleLoops(bowtie).length, 2);
near(
	"bow tie area is half the square",
	enclosedArea(bowtie),
	90_000 / 2,
	90_000 * 1e-4,
);
same(
	"bow tie figures flag the crossing",
	figures(bowtie).selfIntersecting,
	true,
);
near(
	"bow tie figures use the lobes",
	figures(bowtie).area,
	(90_000 / 2) * FT * FT,
	1e-6,
);

// testUntangleRestoresTheSquare.
const fixed = untangled(bowtie);
same("untangle keeps the first point", fixed[0], a);
same(
	"untangle keeps every point",
	new Set(fixed).size === 4 && [a, b, c, d].every((p) => fixed.includes(p)),
	true,
);
same("untangled square is simple", isSelfIntersecting(fixed), false);
near("untangled square area", ringArea(fixed), 90_000, 1e-6);

// testUntangleOnScrambledPentagonTerminatesSimple, testPentagramLobesAddUp.
const pent = [0, 1, 2, 3, 4].map((i) => ({
	x: 200 * Math.sin((i * 72 * Math.PI) / 180),
	y: -200 * Math.cos((i * 72 * Math.PI) / 180),
}));
const star = [pent[0], pent[2], pent[4], pent[1], pent[3]];
same("pentagram is detected", isSelfIntersecting(star), true);
same(
	"untangled pentagram is simple",
	isSelfIntersecting(untangled(star)),
	false,
);
near(
	"untangled pentagram is the pentagon",
	ringArea(untangled(star)),
	ringArea(pent),
	0.01,
);
same(
	"pentagram lobes are simple",
	simpleLoops(star).length >= 2 &&
		simpleLoops(star).every((loop) => !isSelfIntersecting(loop)),
	true,
);
near(
	"regular pentagon area",
	ringArea(pent),
	2.5 * 200 * 200 * Math.sin((72 * Math.PI) / 180),
	1e-6,
);

// testTouchingAtSharedVertexIsNotACrossing.
same(
	"touching at a vertex is not a crossing",
	isSelfIntersecting([a, b, c, d, { x: -150, y: 150 }]),
	false,
);

// ---- Number formatting (Units.swift), checked against the app's first screenshot ---------------

const northPasture = 5_434_821 * FT * FT; // the "North pasture" plot in store screenshot 1
same("screenshot: acres", formatArea(northPasture, "acres"), "124.77 ac");
same("screenshot: hectares", formatArea(northPasture, "hectares"), "50.49 ha");
same(
	"screenshot: square feet",
	formatArea(northPasture, "squareFeet"),
	"5,434,821 ft²",
);
same(
	"screenshot: square metres",
	formatArea(northPasture, "squareMetres"),
	"504,911 m²",
);
same("screenshot: perimeter", formatLength(10_043 * FT, "feet"), "10,043 ft");
same(
	"under 10 acres keeps 3 decimals",
	formatArea(4_046.856_422_4 * 2.5, "acres"),
	"2.500 ac",
);
same(
	"1,000 acres and up keeps 1 decimal",
	formatArea(4_046.856_422_4 * 1234.56, "acres"),
	"1,234.6 ac",
);
same("miles keep decimals", formatLength(1_609.344 * 1.9, "miles"), "1.900 mi");
same("zero", formatArea(0, "acres"), "0 ac");

// ---- The app's ellipsoid method on the same shapes ---------------------------------------------
// Port of Geo/Geodesy.swift (authalic-sphere area, Vincenty distance) and LocalGrid.unproject.

const A = 6_378_137;
const F = 1 / 298.257_223_563;
const B = A * (1 - F);
const E2 = F * (2 - F);
const E = Math.sqrt(E2);
const rad = Math.PI / 180;
const q = (sinPhi: number) => {
	const es = E * sinPhi;
	return (
		(1 - E2) *
		(sinPhi / (1 - es * es) - (1 / (2 * E)) * Math.log((1 - es) / (1 + es)))
	);
};
const qp = q(1);
const authalicRadius = A * Math.sqrt(qp / 2);
const authalicLatitude = (phi: number) =>
	Math.asin(Math.max(-1, Math.min(1, q(Math.sin(phi)) / qp)));
const remainder = (x: number, y: number) => x - y * Math.round(x / y);

type Geo = { lat: number; lon: number };

function geodesicArea(ring: Geo[]): number {
	if (ring.length < 3) return 0;
	let sum = 0;
	for (let i = 0; i < ring.length; i++) {
		const p1 = ring[i];
		const p2 = ring[(i + 1) % ring.length];
		const t1 = Math.tan(authalicLatitude(p1.lat * rad) / 2);
		const t2 = Math.tan(authalicLatitude(p2.lat * rad) / 2);
		const dLon = remainder((p2.lon - p1.lon) * rad, 2 * Math.PI);
		sum += 2 * Math.atan2(Math.tan(dLon / 2) * (t1 + t2), 1 + t1 * t2);
	}
	return Math.abs(sum * authalicRadius * authalicRadius);
}

function vincenty(p1: Geo, p2: Geo): number {
	if (p1.lat === p2.lat && p1.lon === p2.lon) return 0;
	const L = remainder((p2.lon - p1.lon) * rad, 2 * Math.PI);
	const U1 = Math.atan((1 - F) * Math.tan(p1.lat * rad));
	const U2 = Math.atan((1 - F) * Math.tan(p2.lat * rad));
	const sinU1 = Math.sin(U1);
	const cosU1 = Math.cos(U1);
	const sinU2 = Math.sin(U2);
	const cosU2 = Math.cos(U2);
	let lambda = L;
	let sinSigma = 0;
	let cosSigma = 0;
	let sigma = 0;
	let cosSqAlpha = 0;
	let cos2SigmaM = 0;
	for (let i = 0; i < 200; i++) {
		const sinLambda = Math.sin(lambda);
		const cosLambda = Math.cos(lambda);
		const t1 = cosU2 * sinLambda;
		const t2 = cosU1 * sinU2 - sinU1 * cosU2 * cosLambda;
		sinSigma = Math.sqrt(t1 * t1 + t2 * t2);
		if (sinSigma === 0) return 0;
		cosSigma = sinU1 * sinU2 + cosU1 * cosU2 * cosLambda;
		sigma = Math.atan2(sinSigma, cosSigma);
		const sinAlpha = (cosU1 * cosU2 * sinLambda) / sinSigma;
		cosSqAlpha = 1 - sinAlpha * sinAlpha;
		cos2SigmaM =
			cosSqAlpha !== 0 ? cosSigma - (2 * sinU1 * sinU2) / cosSqAlpha : 0;
		const C = (F / 16) * cosSqAlpha * (4 + F * (4 - 3 * cosSqAlpha));
		const previous = lambda;
		lambda =
			L +
			(1 - C) *
				F *
				sinAlpha *
				(sigma +
					C *
						sinSigma *
						(cos2SigmaM + C * cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM)));
		if (Math.abs(lambda - previous) < 1e-12) break;
	}
	const uSq = (cosSqAlpha * (A * A - B * B)) / (B * B);
	const bigA =
		1 + (uSq / 16384) * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
	const bigB = (uSq / 1024) * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
	const deltaSigma =
		bigB *
		sinSigma *
		(cos2SigmaM +
			(bigB / 4) *
				(cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM) -
					(bigB / 6) *
						cos2SigmaM *
						(-3 + 4 * sinSigma * sinSigma) *
						(-3 + 4 * cos2SigmaM * cos2SigmaM)));
	return B * bigA * (sigma - deltaSigma);
}

/** LocalGrid.unproject: drawing feet (x east, y south) to latitude and longitude around an origin. */
function place(origin: Geo) {
	const phi = origin.lat * rad;
	const w = Math.sqrt(1 - E2 * Math.sin(phi) * Math.sin(phi));
	const metresPerDegLat = ((A * (1 - E2)) / (w * w * w)) * rad;
	const metresPerDegLon = (A / w) * Math.cos(phi) * rad;
	return (p: Pt): Geo => ({
		lat: origin.lat - (p.y * FT) / metresPerDegLat,
		lon: origin.lon + (p.x * FT) / metresPerDegLon,
	});
}

// The port itself, against the app's tests.
near("port: WGS84 authalic radius", authalicRadius, 6_371_007.181, 0.001);
near(
	"port: Vincenty, Flinders Peak to Buninyong",
	vincenty(
		{
			lat: -(37 + 57 / 60 + 3.7203 / 3600),
			lon: 144 + 25 / 60 + 29.5244 / 3600,
		},
		{
			lat: -(37 + 39 / 60 + 10.1561 / 3600),
			lon: 143 + 55 / 60 + 35.3839 / 3600,
		},
	),
	54_972.271,
	0.001,
);
near(
	"port: 1° of latitude at the equator",
	vincenty({ lat: 0, lon: 0 }, { lat: 1, lon: 0 }),
	110_574.4,
	0.1,
);
const central = [
	{ lat: 40.7644, lon: -73.9735 },
	{ lat: 40.7681, lon: -73.9819 },
	{ lat: 40.8005, lon: -73.9582 },
	{ lat: 40.7969, lon: -73.9494 },
];
near(
	"port: Central Park is about 843 acres",
	geodesicArea(central) / 4_046.856_422_4,
	843,
	843 * 0.015,
);

// The drawing placed near Ames, Iowa (the coordinates in the app's review notes). Like the app's
// LocalGrid(around:), the flat grid is centred on the shape, where it is most exact.
const toGeo = place({ lat: 42.0672, lon: -93.5459 });
function agrees(name: string, ring: Pt[]) {
	const cx = ring.reduce((sum, p) => sum + p.x, 0) / ring.length;
	const cy = ring.reduce((sum, p) => sum + p.y, 0) / ring.length;
	const geo = ring.map((p) => toGeo({ x: p.x - cx, y: p.y - cy }));
	const appArea = geodesicArea(geo);
	const appPerimeter = geo.reduce(
		(sum, p, i) => sum + vincenty(p, geo[(i + 1) % geo.length]),
		0,
	);
	const flat = figures(ring);
	// 1e-5 is 0.001%, a tenth of the 0.01% the app states. What is left is the flat grid itself.
	near(
		`${name}: flat area vs the app's ellipsoid area (relative)`,
		flat.area / appArea,
		1,
		1e-5,
	);
	near(
		`${name}: flat perimeter vs the app's Vincenty perimeter (relative)`,
		flat.length / appPerimeter,
		1,
		1e-5,
	);
}
agrees("660 × 66 ft", rect(660, 66));
agrees("the forty", rect(1320, 1320, -660, -660));
agrees("the L", ell);
agrees("the demo parcel", demoParcel);

// ---- The demo parcel the page opens with -------------------------------------------------------

const parcel = figures(demoParcel);
near("demo parcel area (ft²)", ringArea(demoParcel), 580_075, 1e-6);
same("demo parcel is simple", parcel.selfIntersecting, false);
same(
	"demo parcel reads",
	[
		formatArea(parcel.area, "acres"),
		formatArea(parcel.area, "hectares"),
		formatLength(parcel.length, "feet"),
	],
	["13.32 ac", "5.389 ha", "3,187 ft"],
);
near("demo parcel side 1", distance(demoParcel[0], demoParcel[1]), 760, 1e-9);

function rotate(ring: Pt[], angle: number): Pt[] {
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);
	return ring.map((p) => ({
		x: p.x * cos - p.y * sin,
		y: p.x * sin + p.y * cos,
	}));
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) throw new Error(`${failed} geometry checks failed`);
