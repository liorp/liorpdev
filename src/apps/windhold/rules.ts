/** Cone width and Good/Bad from windhold_core::Wind. Deer side is a bearing. */

const DIRS = [
	"north",
	"northeast",
	"east",
	"southeast",
	"south",
	"southwest",
	"west",
	"northwest",
] as const;

export function cardinal(deg: number): string {
	const n = ((deg % 360) + 360) % 360;
	return DIRS[Math.round(n / 45) % 8];
}

/** Half-angle of the cone, in degrees. Light wind and a high gust ratio spread it. */
export function coneWidth(speed: number, gust: number): number {
	const safe = Math.max(speed, 1);
	return Math.min(80, 12 + 40 / safe + 15 * Math.max(gust / safe - 1, 0));
}

function wrap(deg: number): number {
	return ((deg % 360) + 360) % 360;
}

/** Smallest angle from `downwind` to `bearing`, matching rem_euclid in the core. */
export function offset(bearing: number, downwind: number): number {
	const shifted = wrap(bearing - downwind + 180);
	return Math.abs(shifted - 180);
}

export function covers(
	from: number,
	speed: number,
	gust: number,
	bearing: number,
): boolean {
	if (!(speed > 0)) return false;
	const downwind = wrap(from + 180);
	return offset(bearing, downwind) <= coneWidth(speed, gust) + 15;
}

export function scentLine(from: number): string {
	const down = wrap(from + 180);
	return `Wind from the ${cardinal(from)} blows scent ${cardinal(down)}.`;
}
