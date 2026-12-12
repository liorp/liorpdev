import {
	type CSSProperties,
	type KeyboardEvent as ReactKeyboardEvent,
	type PointerEvent as ReactPointerEvent,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { AppBar, HeroEnter, StoreButton } from "../shared";
import { drawFrozen, drawRun, drawShape } from "./draw";
import {
	createRun,
	enlargeActive,
	fieldScale,
	GAME,
	multiplierActive,
	type Run,
	type Shape,
	shapeColor,
	step,
} from "./game";
import { usePrefersReducedMotion } from "./hooks";
import { app, theme } from "./theme";

type Mode = "idle" | "playing" | "over";
type Input = "pointer" | "keys";
type Result = {
	score: number;
	seconds: string;
	reason: "hit" | "lift";
	/** What held the player: a finger, a mouse button or the keyboard. */
	held: "touch" | "mouse" | "keys";
	shape?: Shape;
};

/**
 * The resting field, like the app's menu: one of each shape, some large, drifting a little
 * around a fixed place. Positions are fractions of the field, for a wide and a narrow layout.
 */
const RESTING: {
	shape: Shape;
	r: number;
	wide: [number, number];
	narrow: [number, number];
}[] = [
	{ shape: "triangle", r: 66, wide: [0.9, 0.2], narrow: [0.85, 0.17] },
	{ shape: "diamond", r: 52, wide: [0.55, 0.84], narrow: [0.13, 0.51] },
	{ shape: "hexagon", r: 30, wide: [0.56, 0.26], narrow: [0.17, 0.23] },
	{ shape: "star", r: 26, wide: [0.91, 0.84], narrow: [0.88, 0.8] },
	{ shape: "square", r: 21, wide: [0.68, 0.93], narrow: [0.09, 0.8] },
	{ shape: "circle", r: 22, wide: [0.97, 0.5], narrow: [0.93, 0.47] },
];

const BEST_KEY = "evade-demo-best";
const MOVE_KEYS: Record<string, [number, number]> = {
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0],
	ArrowUp: [0, -1],
	ArrowDown: [0, 1],
	a: [-1, 0],
	d: [1, 0],
	w: [0, -1],
	s: [0, 1],
};

/**
 * The hero is the game's field. Hold the green circle and a run starts, with the app's own
 * rules (./game.ts). Letting go ends the run, as it does in the app.
 */
export function Hero() {
	const reducedMotion = usePrefersReducedMotion();
	const [playAnyway, setPlayAnyway] = useState(false);
	const still = reducedMotion && !playAnyway;

	const [mode, setMode] = useState<Mode>("idle");
	const [result, setResult] = useState<Result | null>(null);

	const fieldRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const discRef = useRef<HTMLButtonElement>(null);
	const scoreRef = useRef<HTMLSpanElement>(null);
	const bestRef = useRef<HTMLSpanElement>(null);
	const timeRef = useRef<HTMLSpanElement>(null);

	// Everything the frame loop touches lives here, outside React state.
	const sim = useRef({
		w: 0,
		h: 0,
		scale: 1,
		home: { x: 0, y: 0 },
		wide: false,
		restTime: 0,
		mode: "idle" as Mode,
		input: "pointer" as Input,
		run: null as Run | null,
		fade: 0,
		/** How much of a finished run's frozen field still shows, 1 to 0. */
		frozen: 0,
		settled: false,
		settleTimer: 0,
		best: 0,
		raf: 0,
		last: 0,
		visible: true,
		still: false,
		pointerId: -1,
		touch: false,
		client: { x: 0, y: 0 },
		keys: new Set<string>(),
		shownScore: -1,
		shownTenths: -1,
		shownBest: "",
	}).current;
	const control = useRef({
		start: (_input: Input, _x?: number, _y?: number) => {},
		finish: (_reason: Result["reason"]) => {},
	}).current;

	useLayoutEffect(() => {
		const field = fieldRef.current;
		const canvas = canvasRef.current;
		const disc = discRef.current;
		const hero = field?.parentElement;
		const ctx = canvas?.getContext("2d");
		if (!field || !hero || !canvas || !disc || !ctx) return;
		sim.still = still;

		const toField = (clientX: number, clientY: number) => {
			const rect = field.getBoundingClientRect();
			const r = GAME.PLAYER_RADIUS * sim.scale;
			return {
				x: Math.min(sim.w - r, Math.max(r, clientX - rect.left)),
				y: Math.min(sim.h - r, Math.max(r, clientY - rect.top)),
			};
		};

		const showBest = () => {
			const score = sim.run?.score ?? 0;
			const text =
				sim.best > 0 && score > sim.best
					? "New best"
					: sim.best > 0
						? `Best: ${sim.best}`
						: "";
			if (text === sim.shownBest || !bestRef.current) return;
			sim.shownBest = text;
			bestRef.current.textContent = text;
			bestRef.current.toggleAttribute("data-new", text === "New best");
		};

		const paint = () => {
			ctx.clearRect(0, 0, sim.w, sim.h);
			const resting =
				sim.mode === "idle"
					? 1
					: sim.mode === "playing"
						? sim.fade
						: sim.settled
							? 1 - sim.frozen
							: 0;
			if (resting > 0)
				for (const [i, shape] of RESTING.entries()) {
					const [fx, fy] = sim.wide ? shape.wide : shape.narrow;
					const t = sim.restTime / 1000;
					const reach = 14 * sim.scale;
					// Leave room for the whole drift on small screens.
					const pad = shape.r * sim.scale + reach + 8;
					const x = Math.max(pad, Math.min(sim.w - pad, fx * sim.w));
					const y = Math.max(pad, Math.min(sim.h - pad, fy * sim.h));
					drawShape(
						ctx,
						shape.shape,
						x + Math.sin(t / (1.7 + i * 0.3) + i * 2) * reach,
						y + Math.cos(t / (2.4 - i * 0.15) + i) * reach,
						shape.r * sim.scale,
						shapeColor(shape.shape, 0),
						resting,
					);
				}
			const run = sim.run;
			if (!run) return;
			if (sim.mode === "over") {
				if (sim.frozen > 0) drawFrozen(ctx, run, sim.frozen);
				return;
			}
			drawRun(ctx, run);
			const r = GAME.PLAYER_RADIUS * sim.scale;
			disc.style.transform = `translate3d(${run.px - r}px, ${run.py - r}px, 0) scale(${enlargeActive(run) ? GAME.DEBUFF_ENLARGE_SCALE : 1})`;
			if (run.score !== sim.shownScore && scoreRef.current) {
				sim.shownScore = run.score;
				scoreRef.current.textContent = String(run.score);
			}
			scoreRef.current?.toggleAttribute("data-x3", multiplierActive(run));
			const tenths = Math.floor(run.time / 100);
			if (tenths !== sim.shownTenths && timeRef.current) {
				sim.shownTenths = tenths;
				timeRef.current.textContent = `${(tenths / 10).toFixed(1)} s`;
			}
			showBest();
		};

		const layout = () => {
			const rect = field.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			sim.w = rect.width;
			sim.h = rect.height;
			sim.scale = fieldScale(sim.w, sim.h);
			canvas.width = Math.round(sim.w * dpr);
			canvas.height = Math.round(sim.h * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

			// On a wide screen the copy sits on the left of the field, so the player and the
			// resting shapes keep to the right. On a phone the field is its own band.
			sim.wide = window.matchMedia("(min-width: 48rem)").matches;
			sim.home = sim.wide
				? { x: sim.w * 0.72, y: sim.h * 0.52 }
				: { x: sim.w * 0.5, y: sim.h * 0.51 };
			field.style.setProperty("--s", String(sim.scale));
			field.style.setProperty("--hx", `${sim.home.x}px`);
			field.style.setProperty("--hy", `${sim.home.y}px`);
			if (sim.run) {
				sim.run.w = sim.w;
				sim.run.h = sim.h;
			}
			paint();
		};

		const running = () =>
			sim.visible &&
			!document.hidden &&
			!sim.still &&
			(sim.mode !== "over" || sim.settled);

		const tick = (now: number) => {
			sim.raf = 0;
			const dt = Math.min(now - sim.last, 50);
			sim.last = now;
			const run = sim.run;
			if (sim.mode === "playing" && run) {
				if (sim.input === "pointer") {
					// Read the pointer against the field every frame, so the player stays under
					// the finger if the page scrolls.
					const at = toField(sim.client.x, sim.client.y);
					run.px = at.x;
					run.py = at.y;
				} else {
					let dx = 0;
					let dy = 0;
					for (const key of sim.keys) {
						dx += MOVE_KEYS[key]?.[0] ?? 0;
						dy += MOVE_KEYS[key]?.[1] ?? 0;
					}
					const length = Math.hypot(dx, dy) || 1;
					const reach = 380 * sim.scale * (dt / 1000);
					const r = GAME.PLAYER_RADIUS * sim.scale;
					run.px = Math.min(
						sim.w - r,
						Math.max(r, run.px + (dx / length) * reach),
					);
					run.py = Math.min(
						sim.h - r,
						Math.max(r, run.py + (dy / length) * reach),
					);
				}
				step(run, dt);
				if (run.over) {
					control.finish("hit");
					return;
				}
				sim.fade = Math.max(0, sim.fade - dt / 220);
			} else {
				sim.restTime += dt;
				sim.frozen = Math.max(0, sim.frozen - dt / 320);
			}
			paint();
			if (running()) sim.raf = requestAnimationFrame(tick);
		};

		const wake = () => {
			if (sim.raf || !running()) return;
			sim.last = performance.now();
			sim.raf = requestAnimationFrame(tick);
		};
		const sleep = () => {
			cancelAnimationFrame(sim.raf);
			sim.raf = 0;
		};

		control.start = (input, clientX, clientY) => {
			if (sim.still || sim.mode === "playing") return;
			const at =
				input === "pointer" && clientX != null && clientY != null
					? toField(clientX, clientY)
					: sim.home;
			sim.run = createRun(sim.w, sim.h, at.x, at.y);
			sim.input = input;
			sim.mode = "playing";
			sim.fade = sim.frozen > 0 ? 0 : 1;
			sim.frozen = 0;
			sim.settled = false;
			window.clearTimeout(sim.settleTimer);
			hero.toggleAttribute("data-frozen", false);
			sim.shownScore = -1;
			sim.shownTenths = -1;
			sim.keys.clear();
			if (clientX != null && clientY != null)
				sim.client = { x: clientX, y: clientY };
			field.toggleAttribute("data-live", true);
			setMode("playing");
			// A phone may show only part of the field. Bring all of it into view.
			field.scrollIntoView({
				block: "nearest",
				behavior: reducedMotion ? "auto" : "smooth",
			});
			wake();
		};

		control.finish = (reason) => {
			const run = sim.run;
			if (sim.mode !== "playing" || !run) return;
			sleep();
			sim.keys.clear();
			if (sim.pointerId !== -1 && disc.hasPointerCapture(sim.pointerId))
				disc.releasePointerCapture(sim.pointerId);
			sim.pointerId = -1;
			field.toggleAttribute("data-live", false);
			disc.style.transform = "";
			// A tap is not a run. Go back to the resting field.
			if (reason === "lift" && run.time < 350 && run.score === 0) {
				sim.run = null;
				sim.mode = "idle";
				sim.fade = 0;
				setMode("idle");
				wake();
				return;
			}
			run.over = true;
			sim.mode = "over";
			sim.fade = 0;
			// The app keeps the frozen field on screen behind the score. Here it stays for a
			// moment, then the resting field comes back under the score.
			sim.frozen = 1;
			sim.settled = false;
			hero.toggleAttribute("data-frozen", true);
			sim.settleTimer = window.setTimeout(() => {
				sim.settled = true;
				hero.toggleAttribute("data-frozen", false);
				wake();
			}, 2400);
			showBest();
			if (run.score > sim.best) {
				sim.best = run.score;
				try {
					localStorage.setItem(BEST_KEY, String(sim.best));
				} catch {
					// Private browsing. The best score then lasts for this visit only.
				}
			}
			paint();
			setResult({
				score: run.score,
				seconds: (Math.floor(run.time / 100) / 10).toFixed(1),
				reason,
				held: sim.input === "keys" ? "keys" : sim.touch ? "touch" : "mouse",
				shape: run.fatal?.shape,
			});
			setMode("over");
		};

		try {
			sim.best = Number(localStorage.getItem(BEST_KEY)) || 0;
		} catch {
			sim.best = 0;
		}
		layout();
		showBest();

		const resize = new ResizeObserver(layout);
		resize.observe(field);
		const view = new IntersectionObserver(([entry]) => {
			sim.visible = entry?.isIntersecting ?? true;
			if (sim.visible) wake();
			else sleep();
		});
		view.observe(field);
		const onVisibility = () => (document.hidden ? sleep() : wake());
		document.addEventListener("visibilitychange", onVisibility);
		wake();

		return () => {
			sleep();
			window.clearTimeout(sim.settleTimer);
			if (sim.mode === "over") {
				sim.settled = true;
				sim.frozen = 0;
				hero.toggleAttribute("data-frozen", false);
			}
			resize.disconnect();
			view.disconnect();
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, [still, reducedMotion, sim, control]);

	const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
		if (event.pointerType === "mouse" && event.button !== 0) return;
		if (sim.mode === "playing" || sim.still) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		sim.pointerId = event.pointerId;
		sim.touch = event.pointerType === "touch";
		control.start("pointer", event.clientX, event.clientY);
	};
	const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
		if (event.pointerId !== sim.pointerId) return;
		sim.client = { x: event.clientX, y: event.clientY };
		// A mouse button released outside the window sends no pointerup. Catch it on the way back.
		if (event.pointerType === "mouse" && event.buttons === 0)
			control.finish("lift");
	};
	const onPointerEnd = (event: ReactPointerEvent<HTMLButtonElement>) => {
		if (event.pointerId !== sim.pointerId) return;
		if (sim.input === "pointer") control.finish("lift");
	};
	const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
		const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
		if (sim.mode === "playing" && sim.input === "keys") {
			if (key in MOVE_KEYS) sim.keys.add(key);
			else if (key === "Escape") control.finish("lift");
			else if (key !== " " && key !== "Enter") return;
			event.preventDefault();
		} else if (sim.mode !== "playing" && (key === " " || key === "Enter")) {
			event.preventDefault();
			control.start("keys");
		}
	};
	const onKeyUp = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
		sim.keys.delete(
			event.key.length === 1 ? event.key.toLowerCase() : event.key,
		);
	};
	const onBlur = () => {
		if (sim.mode === "playing" && sim.input === "keys") control.finish("lift");
	};

	const reason = !result
		? ""
		: result.reason === "hit" && result.shape
			? `Hit by a ${result.shape} after ${result.seconds} seconds.`
			: result.held === "keys"
				? `You stopped after ${result.seconds} seconds.`
				: `You let go after ${result.seconds} seconds. ${result.held === "touch" ? "Lifting your finger" : "Letting go"} ends the run.`;
	// The score is drawn outside React, so a finished run is also said in words.
	const announcement =
		mode === "over" && result
			? `Run over. Score ${result.score}. ${reason}`
			: "";

	return (
		<section className="ev-hero bg-app-bg text-app-text" data-mode={mode}>
			<div className="ev-copy-wrap">
				<div className="mx-auto w-full max-w-app px-app-gutter">
					<HeroEnter className="ev-copy">
						<div
							className="app-hero-item"
							style={{ "--i": 0 } as CSSProperties}
						>
							<AppBar app={app} />
						</div>
						<h1
							className="app-hero-item ev-h1 mt-3 text-balance font-app-display font-bold sm:mt-6"
							style={{ "--i": 1 } as CSSProperties}
						>
							{app.intent.slice(0, app.intent.lastIndexOf(" "))}{" "}
							<span>{app.intent.split(" ").at(-1)}</span>
						</h1>
						<p
							className="app-hero-item mt-5 max-w-[26rem] text-pretty text-app-lead text-app-muted"
							style={{ "--i": 2 } as CSSProperties}
						>
							{app.answer}
						</p>
						<div
							className="app-hero-item"
							style={{ "--i": 3 } as CSSProperties}
						>
							<StoreButton app={app} theme={theme} className="mt-8" />
						</div>
					</HeroEnter>
				</div>
			</div>

			{/* The context menu is off here so a long press does not interrupt a run. */}
			<div
				ref={fieldRef}
				id="play"
				className="ev-field"
				data-still={still || undefined}
				onContextMenu={(event) => event.preventDefault()}
			>
				<canvas ref={canvasRef} className="ev-canvas" />

				<div className="ev-hud">
					<span ref={scoreRef} className="ev-score">
						0
					</span>
					<span className="ev-meta">
						<span ref={timeRef} className="ev-time" />
						<span ref={bestRef} className="ev-best" />
					</span>
					{mode === "over" && <span className="ev-reason">{reason}</span>}
				</div>

				<button
					ref={discRef}
					type="button"
					className="ev-disc"
					disabled={still}
					aria-label={
						mode === "over"
							? "Hold and drag to play again"
							: "Hold and drag to play a run of Evade"
					}
					aria-describedby={still ? undefined : "ev-keys"}
					onPointerDown={onPointerDown}
					onPointerMove={onPointerMove}
					onPointerUp={onPointerEnd}
					onPointerCancel={onPointerEnd}
					onLostPointerCapture={onPointerEnd}
					onKeyDown={onKeyDown}
					onKeyUp={onKeyUp}
					onBlur={onBlur}
				/>

				<div className="ev-prompt">
					{still ? (
						<>
							<p className="ev-prompt-note">
								Reduce Motion is on, so the demo is paused.
							</p>
							<button
								type="button"
								className="ev-play-anyway"
								onClick={() => setPlayAnyway(true)}
							>
								Play the demo
							</button>
						</>
					) : (
						<>
							<p className="ev-prompt-title">
								{mode === "over" ? "Hold to play again" : "Hold to play"}
							</p>
							<p id="ev-keys" className="ev-keys">
								Press Space to start. Move with the arrow keys. Press Escape to
								stop.
							</p>
						</>
					)}
				</div>

				<p role="status" className="sr-only">
					{announcement}
				</p>
			</div>
		</section>
	);
}
