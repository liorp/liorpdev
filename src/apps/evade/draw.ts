/**
 * Canvas drawing for the field. Shapes, colours and sizes follow the app's entity components
 * (Enemy.tsx, Booster.tsx, Debuff.tsx, Player.tsx): flat fills, no glow.
 */
import {
	BOOSTER_COLOR,
	DEBUFF_COLOR,
	type Enemy,
	enlargeActive,
	FATAL_COLOR,
	GAME,
	type Pickup,
	PLAYER_COLOR,
	playerRadius,
	type Run,
	type Shape,
	shapeColor,
	shieldActive,
} from "./game";

type Ctx = CanvasRenderingContext2D;

/** Polygon points for a shape, centred on 0,0. A circle has none. */
export function shapePoints(shape: Shape, r: number): [number, number][] {
	if (shape === "circle") return [];
	const sides =
		shape === "triangle"
			? 3
			: shape === "hexagon"
				? 6
				: shape === "star"
					? 10
					: 4;
	const rotation = shape === "square" ? Math.PI / 4 : -Math.PI / 2;
	return Array.from({ length: sides }, (_, i) => {
		const radius = shape === "star" && i % 2 === 1 ? r * 0.45 : r - 1;
		const angle = rotation + (i * Math.PI * 2) / sides;
		return [Math.cos(angle) * radius, Math.sin(angle) * radius];
	});
}

function tracePath(ctx: Ctx, shape: Shape, x: number, y: number, r: number) {
	ctx.beginPath();
	if (shape === "circle") {
		ctx.arc(x, y, r - 1, 0, Math.PI * 2);
		return;
	}
	for (const [i, [dx, dy]] of shapePoints(shape, r).entries()) {
		if (i === 0) ctx.moveTo(x + dx, y + dy);
		else ctx.lineTo(x + dx, y + dy);
	}
	ctx.closePath();
}

/** A shape's colour drifts toward yellow as its time on the field runs out. */
export function ttlColor(ttl: number, base: string) {
	const t = Math.max(0, Math.min(1, ttl));
	const n = Number.parseInt(base.slice(1), 16);
	const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255];
	return `rgb(${r}, ${Math.min(255, g + Math.round((1 - t) * (200 - g)))}, ${Math.round(b * t)})`;
}

export function drawShape(
	ctx: Ctx,
	shape: Shape,
	x: number,
	y: number,
	r: number,
	color: string,
	alpha = 1,
) {
	ctx.globalAlpha = alpha;
	ctx.fillStyle = color;
	tracePath(ctx, shape, x, y, r);
	ctx.fill();
	ctx.globalAlpha = 1;
}

function drawEnemy(ctx: Ctx, e: Enemy, time: number, scale: number, dim = 1) {
	const age = time - e.born;
	const ttl = Math.max(0, 1 - age / GAME.ENEMY_MAX_DURATION);
	const fadeIn = Math.min(1, age / 200);
	const fadeOut = ttl < 0.025 ? ttl / 0.025 : 1;
	drawShape(
		ctx,
		e.shape,
		e.x,
		e.y,
		GAME.ENEMY_RADIUS * scale,
		ttlColor(ttl, shapeColor(e.shape, e.colorVariant)),
		fadeIn * fadeOut * dim,
	);
}

function roundRect(
	ctx: Ctx,
	x: number,
	y: number,
	w: number,
	h: number,
	r: number,
) {
	ctx.beginPath();
	ctx.roundRect(x, y, w, h, r);
}

function drawPickup(ctx: Ctx, p: Pickup, time: number, scale: number, dim = 1) {
	const duration =
		p.kind === "enlarge" ? GAME.DEBUFF_DURATION : GAME.BOOSTER_DURATION;
	const age = time - p.born;
	const ttl = Math.max(0, 1 - age / duration);
	const alpha = Math.min(1, age / 200) * (ttl < 0.04 ? ttl / 0.04 : 1) * dim;
	// The app pulses a pickup between 1 and 1.1 every 400 ms.
	const pulse = 1 + 0.1 * (0.5 - 0.5 * Math.cos((age / 400) * Math.PI));
	const color = p.kind === "enlarge" ? DEBUFF_COLOR : BOOSTER_COLOR;
	const size = GAME.BOOSTER_RADIUS * 2;

	ctx.save();
	ctx.translate(p.x, p.y);
	ctx.scale(scale * pulse, scale * pulse);
	ctx.globalAlpha = alpha;
	ctx.fillStyle = color;
	roundRect(ctx, -size / 2, -size / 2, size, size, 10);
	ctx.fill();
	ctx.fillStyle = "#000";
	if (p.kind === "plus") {
		roundRect(ctx, -10, -3, 20, 6, 2);
		ctx.fill();
		roundRect(ctx, -3, -10, 6, 20, 2);
		ctx.fill();
	} else if (p.kind === "shield") {
		ctx.beginPath();
		ctx.roundRect(-10, -10.8, 20, 21.6, [10, 10, 4, 4]);
		ctx.fill();
		ctx.fillStyle = color;
		ctx.beginPath();
		ctx.roundRect(-6, -8.1, 12, 12.6, [6, 6, 2, 2]);
		ctx.fill();
	} else if (p.kind === "multiplier") {
		ctx.font = '800 19px "Archivo Variable", system-ui, sans-serif';
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("x3", 0, 1);
	} else {
		// Four arrowheads pointing out: the debuff that makes the player bigger.
		for (let i = 0; i < 4; i++) {
			ctx.save();
			ctx.rotate((i * Math.PI) / 2);
			ctx.beginPath();
			ctx.moveTo(0, -12);
			ctx.lineTo(3, -6);
			ctx.lineTo(-3, -6);
			ctx.closePath();
			ctx.fill();
			ctx.restore();
		}
	}
	ctx.restore();
}

/** Rings around the player: the shield, and the outline of an enlarged hitbox. */
function drawPlayerEffects(ctx: Ctx, run: Run) {
	const base = GAME.PLAYER_RADIUS * run.scale;
	if (enlargeActive(run)) {
		ctx.globalAlpha = 0.3;
		ctx.beginPath();
		ctx.arc(run.px, run.py, playerRadius(run) * 1.1, 0, Math.PI * 2);
		ctx.fillStyle = "rgba(255, 68, 68, 0.5)";
		ctx.fill();
		ctx.lineWidth = 3 * run.scale;
		ctx.strokeStyle = DEBUFF_COLOR;
		ctx.stroke();
	}
	if (shieldActive(run)) {
		const pulse = 1 + 0.2 * (0.5 - 0.5 * Math.cos((run.time / 300) * Math.PI));
		ctx.globalAlpha = 0.6;
		ctx.beginPath();
		ctx.arc(run.px, run.py, base * 1.5 * pulse, 0, Math.PI * 2);
		ctx.fillStyle = "rgba(68, 255, 68, 0.2)";
		ctx.fill();
		ctx.lineWidth = 4 * run.scale;
		ctx.strokeStyle = BOOSTER_COLOR;
		ctx.stroke();
	}
	ctx.globalAlpha = 1;
}

/** A live run. The player itself is a DOM element above the canvas. */
export function drawRun(ctx: Ctx, run: Run) {
	if (run.booster) drawPickup(ctx, run.booster, run.time, run.scale);
	if (run.debuff) drawPickup(ctx, run.debuff, run.time, run.scale);
	for (const e of run.enemies) drawEnemy(ctx, e, run.time, run.scale);
	drawPlayerEffects(ctx, run);
}

/**
 * A finished run, as the app shows it: the field frozen at 40%, the shape that ended the run
 * outlined in red, and the player where it stopped.
 */
export function drawFrozen(ctx: Ctx, run: Run, strength = 1) {
	const dim = 0.4 * strength;
	if (run.booster) drawPickup(ctx, run.booster, run.time, run.scale, dim);
	if (run.debuff) drawPickup(ctx, run.debuff, run.time, run.scale, dim);
	for (const e of run.enemies)
		if (e !== run.fatal) drawEnemy(ctx, e, run.time, run.scale, dim);
	drawShape(
		ctx,
		"circle",
		run.px,
		run.py,
		playerRadius(run),
		PLAYER_COLOR,
		dim,
	);
	if (run.fatal) {
		ctx.globalAlpha = strength;
		ctx.lineWidth = 2 * run.scale;
		ctx.strokeStyle = FATAL_COLOR;
		ctx.lineJoin = "round";
		tracePath(
			ctx,
			run.fatal.shape,
			run.fatal.x,
			run.fatal.y,
			GAME.ENEMY_RADIUS * run.scale,
		);
		ctx.stroke();
		ctx.globalAlpha = 1;
	}
}
