/**
 * The rules of an Evade run, ported from the app so the demo on this page scores the way the
 * game does. Sources, all in the app's src/game: constants.ts, systems/difficulty.ts,
 * systems/spawn.ts, systems/movement.ts, systems/collision.ts and GameEngine.ts.
 *
 * Two things differ from the app. The clock is the run's own play time, so a paused run loses
 * nothing. Lengths are multiplied by `scale`, because the field here is not a phone screen.
 * Durations, chances and points are the app's numbers unchanged.
 */

export const GAME = {
	PLAYER_RADIUS: 36,
	ENEMY_RADIUS: 22,
	POINTS_PER_ENEMY: 10,
	SPEED_SCORE_THRESHOLD_MEDIUM: 4,
	SPEED_SCORE_THRESHOLD_HIGH: 7,
	SPEED_SCORE_MULTIPLIER_MEDIUM: 1.5,
	SPEED_SCORE_MULTIPLIER_HIGH: 2.0,
	FIRST_ENEMY_DELAY: 300,
	INITIAL_SPAWN_INTERVAL: 900,
	MIN_SPAWN_INTERVAL: 300,
	SPAWN_SCALE_DURATION: 45000,
	SPEED_SLOW: 112,
	SPEED_MEDIUM: 196,
	SPEED_FAST: 308,
	INITIAL_MAX_ENEMIES: 6,
	FINAL_MAX_ENEMIES: 12,
	MAX_ENEMIES_SCALE_DURATION: 60000,
	INITIAL_JITTER: 10,
	MAX_JITTER: 25,
	JITTER_SCALE_DURATION: 45000,
	JITTER_UPDATE_INTERVAL: 200,
	CORNERS_ONLY_UNTIL: 3000,
	EDGES_UNTIL: 12000,
	MEDIUM_UNLOCK_TIME: 8000,
	FAST_UNLOCK_TIME: 20000,
	ENEMY_TRACKING_DURATION: 1000,
	ENEMY_MAX_DURATION: 10000,
	BOOSTER_RADIUS: 28,
	BOOSTER_SPAWN_INTERVAL: 8000,
	BOOSTER_DURATION: 5000,
	BOOSTER_PLUS_POINTS: 10,
	BOOSTER_SHIELD_DURATION: 3000,
	BOOSTER_MULTIPLIER_DURATION: 5000,
	BOOSTER_MULTIPLIER_VALUE: 3,
	DEBUFF_RADIUS: 28,
	DEBUFF_SPAWN_INTERVAL: 12000,
	DEBUFF_DURATION: 5000,
	DEBUFF_UNLOCK_TIME: 30000,
	DEBUFF_ENLARGE_DURATION: 3000,
	DEBUFF_ENLARGE_SCALE: 1.2,
	EXCLUSION_ZONE_PERCENT: 0.4,
	/** Pickups keep this far from the field edge, and this far from the player. */
	PICKUP_MARGIN: 80,
	PICKUP_MIN_DISTANCE: 150,
	/** A shield hit clears every shape within the collision distance plus this. */
	SHIELD_CLEAR_EXTRA: 50,
} as const;

export type Shape =
	| "circle"
	| "hexagon"
	| "square"
	| "diamond"
	| "triangle"
	| "star";
export type Tier = "slow" | "medium" | "fast";

/** The order sets each shape's colour: palette[(index + colorVariant) % palette.length]. */
export const SHAPES: Shape[] = [
	"circle",
	"hexagon",
	"square",
	"diamond",
	"triangle",
	"star",
];

export const SHAPES_BY_TIER: Record<Tier, [Shape, Shape]> = {
	slow: ["circle", "hexagon"],
	medium: ["square", "diamond"],
	fast: ["triangle", "star"],
};

export const TIER_SPEED: Record<Tier, number> = {
	slow: GAME.SPEED_SLOW,
	medium: GAME.SPEED_MEDIUM,
	fast: GAME.SPEED_FAST,
};

/** The app's "classic" shape theme, its player colour, and its pickup colours. */
export const PALETTE = [
	"#EDEDE6",
	"#66CCFF",
	"#FF6688",
	"#FFCC66",
	"#AA88FF",
	"#66DDCC",
];
export const PLAYER_COLOR = "#00ffaa";
export const BOOSTER_COLOR = "#44ff44";
export const DEBUFF_COLOR = "#ff4444";
export const FATAL_COLOR = "#FF3B30";

export const shapeColor = (shape: Shape, colorVariant: number) =>
	PALETTE[(SHAPES.indexOf(shape) + colorVariant) % PALETTE.length];

export type Enemy = {
	/** A random number, drawn where the app draws its random id. */
	id: number;
	x: number;
	y: number;
	heading: number;
	shape: Shape;
	colorVariant: number;
	jitter: number;
	jitterAt: number;
	born: number;
	tier: Tier;
	/** Field pixels per second. */
	speed: number;
};

export type PickupKind = "plus" | "shield" | "multiplier" | "enlarge";
export type Pickup = {
	id: number;
	kind: PickupKind;
	x: number;
	y: number;
	born: number;
};

export type Run = {
	w: number;
	h: number;
	scale: number;
	/** Play time in ms. */
	time: number;
	score: number;
	px: number;
	py: number;
	enemies: Enemy[];
	booster: Pickup | null;
	debuff: Pickup | null;
	lastSpawn: number;
	lastBooster: number;
	lastDebuff: number;
	shieldUntil: number;
	multiplierUntil: number;
	enlargeUntil: number;
	over: boolean;
	/** The shape that ended the run. */
	fatal: Enemy | null;
};

type Random = () => number;

const lerp = (from: number, to: number, elapsed: number, duration: number) =>
	from + (to - from) * Math.min(elapsed / duration, 1);

export function difficulty(time: number) {
	return {
		spawnInterval: lerp(
			GAME.INITIAL_SPAWN_INTERVAL,
			GAME.MIN_SPAWN_INTERVAL,
			time,
			GAME.SPAWN_SCALE_DURATION,
		),
		maxEnemies: Math.floor(
			lerp(
				GAME.INITIAL_MAX_ENEMIES,
				GAME.FINAL_MAX_ENEMIES,
				time,
				GAME.MAX_ENEMIES_SCALE_DURATION,
			),
		),
		/** Degrees. */
		jitter: lerp(
			GAME.INITIAL_JITTER,
			GAME.MAX_JITTER,
			time,
			GAME.JITTER_SCALE_DURATION,
		),
	};
}

export type SpawnZone = "corner" | "edge" | "any";

export function spawnZone(time: number): SpawnZone {
	if (time < GAME.CORNERS_ONLY_UNTIL) return "corner";
	if (time < GAME.EDGES_UNTIL) return "edge";
	return "any";
}

/** Slow shapes only for 8 s, then medium ones join, then fast ones after 20 s. */
export function speedTier(time: number, random: Random): Tier {
	if (time < GAME.MEDIUM_UNLOCK_TIME) return "slow";
	if (time < GAME.FAST_UNLOCK_TIME) {
		const progress =
			(time - GAME.MEDIUM_UNLOCK_TIME) /
			(GAME.FAST_UNLOCK_TIME - GAME.MEDIUM_UNLOCK_TIME);
		return random() < 0.2 + progress * 0.3 ? "medium" : "slow";
	}
	const progress = Math.min((time - GAME.FAST_UNLOCK_TIME) / 40000, 1);
	const slowChance = 0.5 - progress * 0.3;
	const mediumChance = 0.35 + progress * 0.05;
	const roll = random();
	if (roll < slowChance) return "slow";
	if (roll < slowChance + mediumChance) return "medium";
	return "fast";
}

export type Handedness = "left" | "right";

/**
 * The app keeps shapes from starting under the hand that holds the phone: the bottom corner
 * on that side, 40% of each edge. Right-handed is the app's default.
 */
function underHand(
	x: number,
	y: number,
	w: number,
	h: number,
	hand: Handedness,
) {
	const low = y > h - h * GAME.EXCLUSION_ZONE_PERCENT;
	if (hand === "right") {
		const far = x > w - w * GAME.EXCLUSION_ZONE_PERCENT;
		return (far && low) || (x >= w - 1 && low) || (y >= h - 1 && far);
	}
	const near = x < w * GAME.EXCLUSION_ZONE_PERCENT;
	return (near && low) || (x <= 1 && low) || (y >= h - 1 && near);
}

function randomEdgePoint(
	w: number,
	h: number,
	hand: Handedness,
	random: Random,
) {
	for (let attempt = 0; attempt < 20; attempt++) {
		const edge = Math.floor(random() * 4);
		const along = random();
		const at =
			edge === 0
				? { x: along * w, y: 0 }
				: edge === 1
					? { x: along * w, y: h }
					: edge === 2
						? { x: 0, y: along * h }
						: { x: w, y: along * h };
		if (!underHand(at.x, at.y, w, h, hand)) return at;
	}
	return { x: 0, y: 0 };
}

/** Corners for the first 3 s, corners and edge midpoints until 12 s, then anywhere on an edge. */
export function spawnPosition(
	zone: SpawnZone,
	w: number,
	h: number,
	random: Random,
	hand: Handedness = "right",
): { x: number; y: number } {
	if (zone === "any") return randomEdgePoint(w, h, hand, random);
	const free = (p: { x: number; y: number }) =>
		!underHand(p.x, p.y, w, h, hand);
	const points = [
		{ x: 0, y: 0 },
		{ x: w, y: 0 },
		{ x: 0, y: h },
		{ x: w, y: h },
	].filter(free);
	if (zone === "edge")
		points.push(
			...[
				{ x: w / 2, y: 0 },
				{ x: w / 2, y: h },
				{ x: 0, y: h / 2 },
				{ x: w, y: h / 2 },
			].filter(free),
		);
	return (
		points[Math.floor(random() * points.length)] ??
		randomEdgePoint(w, h, hand, random)
	);
}

/** Points for one shape that left the field. */
export function pointsPerEnemy(
	time: number,
	enemiesLeft: number,
	multiplierActive: boolean,
) {
	const timeMultiplier = 1 + time / 60000;
	const countMultiplier =
		enemiesLeft >= GAME.SPEED_SCORE_THRESHOLD_HIGH
			? GAME.SPEED_SCORE_MULTIPLIER_HIGH
			: enemiesLeft >= GAME.SPEED_SCORE_THRESHOLD_MEDIUM
				? GAME.SPEED_SCORE_MULTIPLIER_MEDIUM
				: 1;
	const points = Math.floor(
		GAME.POINTS_PER_ENEMY * timeMultiplier * countMultiplier,
	);
	return multiplierActive ? points * GAME.BOOSTER_MULTIPLIER_VALUE : points;
}

/** The field is not a phone screen, so lengths scale with its size (a 393 x 852 screen is 1). */
export const fieldScale = (w: number, h: number) =>
	Math.min(2, Math.max(0.85, Math.sqrt((w * h) / (393 * 852))));

export function createRun(w: number, h: number, px: number, py: number): Run {
	return {
		w,
		h,
		scale: fieldScale(w, h),
		time: 0,
		score: 0,
		px,
		py,
		enemies: [],
		booster: null,
		debuff: null,
		// The first shape arrives FIRST_ENEMY_DELAY after the run starts.
		lastSpawn: GAME.FIRST_ENEMY_DELAY - GAME.INITIAL_SPAWN_INTERVAL,
		lastBooster: 0,
		lastDebuff: 0,
		shieldUntil: 0,
		multiplierUntil: 0,
		enlargeUntil: 0,
		over: false,
		fatal: null,
	};
}

// An effect lasts through its end time, as in the app (it is switched off once time passes it).
export const shieldActive = (run: Run) =>
	run.shieldUntil > 0 && run.time <= run.shieldUntil;
export const multiplierActive = (run: Run) =>
	run.multiplierUntil > 0 && run.time <= run.multiplierUntil;
export const enlargeActive = (run: Run) =>
	run.enlargeUntil > 0 && run.time <= run.enlargeUntil;

export const playerRadius = (run: Run) =>
	GAME.PLAYER_RADIUS *
	run.scale *
	(enlargeActive(run) ? GAME.DEBUFF_ENLARGE_SCALE : 1);

function pickupPosition(run: Run, random: Random, avoid: Pickup | null) {
	const margin = GAME.PICKUP_MARGIN * run.scale;
	const minDistance = GAME.PICKUP_MIN_DISTANCE * run.scale;
	let x = 0;
	let y = 0;
	for (let attempt = 0; attempt < 20; attempt++) {
		x = margin + random() * (run.w - margin * 2);
		y = margin + random() * (run.h - margin * 2);
		const nearPlayer = Math.hypot(x - run.px, y - run.py) < minDistance;
		const nearOther =
			avoid != null && Math.hypot(x - avoid.x, y - avoid.y) < minDistance;
		if (!nearPlayer && !nearOther) break;
	}
	return { x, y };
}

/** Advance the run by dt ms. Same order of work as the app's GameEngine.update. */
export function step(run: Run, dt: number, random: Random = Math.random) {
	if (run.over) return;
	run.time += dt;
	const { time, scale } = run;
	const level = difficulty(time);
	const radius = playerRadius(run);
	const enemyRadius = GAME.ENEMY_RADIUS * scale;

	// 1. Collision. A shield takes one hit and clears the shapes around the player.
	const hit = run.enemies.find(
		(e) => Math.hypot(e.x - run.px, e.y - run.py) < radius + enemyRadius,
	);
	if (hit) {
		if (shieldActive(run)) {
			const clear =
				(GAME.PLAYER_RADIUS + GAME.ENEMY_RADIUS + GAME.SHIELD_CLEAR_EXTRA) *
				scale;
			run.enemies = run.enemies.filter(
				(e) => Math.hypot(e.x - run.px, e.y - run.py) > clear,
			);
			run.shieldUntil = 0;
		} else {
			run.over = true;
			run.fatal = hit;
			return;
		}
	}

	// 2. Pickups.
	const { booster, debuff } = run;
	if (
		booster &&
		Math.hypot(booster.x - run.px, booster.y - run.py) <
			radius + GAME.BOOSTER_RADIUS * scale
	) {
		if (booster.kind === "plus") run.score += GAME.BOOSTER_PLUS_POINTS;
		if (booster.kind === "shield")
			run.shieldUntil = time + GAME.BOOSTER_SHIELD_DURATION;
		if (booster.kind === "multiplier")
			run.multiplierUntil = time + GAME.BOOSTER_MULTIPLIER_DURATION;
		run.booster = null;
	}
	if (
		debuff &&
		Math.hypot(debuff.x - run.px, debuff.y - run.py) <
			radius + GAME.DEBUFF_RADIUS * scale
	) {
		run.enlargeUntil = time + GAME.DEBUFF_ENLARGE_DURATION;
		run.debuff = null;
	}

	// 3. Spawn a shape, a booster, a debuff.
	if (
		run.enemies.length < level.maxEnemies &&
		time - run.lastSpawn >= level.spawnInterval
	) {
		const at = spawnPosition(spawnZone(time), run.w, run.h, random);
		const tier = speedTier(time, random);
		run.enemies.push({
			id: random(),
			x: at.x,
			y: at.y,
			heading: 0,
			shape: SHAPES_BY_TIER[tier][Math.floor(random() * 2)] ?? "circle",
			colorVariant: Math.floor(random() * 3),
			jitter: 0,
			jitterAt: time,
			born: time,
			tier,
			speed: TIER_SPEED[tier] * scale,
		});
		run.lastSpawn = time;
	}
	if (!run.booster && time - run.lastBooster >= GAME.BOOSTER_SPAWN_INTERVAL) {
		const kinds: PickupKind[] = ["plus", "shield", "multiplier"];
		const at = pickupPosition(run, random, null);
		run.booster = {
			...at,
			id: random(),
			kind: kinds[Math.floor(random() * kinds.length)] ?? "plus",
			born: time,
		};
		run.lastBooster = time;
	}
	if (
		!run.debuff &&
		time >= GAME.DEBUFF_UNLOCK_TIME &&
		time - run.lastDebuff >= GAME.DEBUFF_SPAWN_INTERVAL
	) {
		const at = pickupPosition(run, random, run.booster);
		run.debuff = { ...at, id: random(), kind: "enlarge", born: time };
		run.lastDebuff = time;
	}
	if (run.booster && time - run.booster.born > GAME.BOOSTER_DURATION)
		run.booster = null;
	if (run.debuff && time - run.debuff.born > GAME.DEBUFF_DURATION)
		run.debuff = null;

	// 4. Move. A shape follows the player for a second, then keeps its heading.
	const before = run.enemies.length;
	for (const e of run.enemies) {
		if (time - e.born < GAME.ENEMY_TRACKING_DURATION) {
			if (time - e.jitterAt >= GAME.JITTER_UPDATE_INTERVAL) {
				e.jitter = (random() - 0.5) * 2 * level.jitter * (Math.PI / 180);
				e.jitterAt = time;
			}
			e.heading = Math.atan2(run.py - e.y, run.px - e.x) + e.jitter;
		}
		const distance = e.speed * (dt / 1000);
		e.x += Math.cos(e.heading) * distance;
		e.y += Math.sin(e.heading) * distance;
	}
	run.enemies = run.enemies.filter(
		(e) =>
			e.x >= -enemyRadius &&
			e.x <= run.w + enemyRadius &&
			e.y >= -enemyRadius &&
			e.y <= run.h + enemyRadius &&
			time - e.born <= GAME.ENEMY_MAX_DURATION,
	);

	// 5. Score every shape that left the field.
	const removed = before - run.enemies.length;
	if (removed > 0)
		run.score +=
			removed * pointsPerEnemy(time, run.enemies.length, multiplierActive(run));
}
