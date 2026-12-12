import {
	type KeyboardEvent as ReactKeyboardEvent,
	type MouseEvent as ReactMouseEvent,
	type ReactNode,
	type PointerEvent as ReactPointerEvent,
	useCallback,
	useEffect,
	useId,
	useLayoutEffect,
	useReducer,
	useRef,
	useState,
} from "react";
import { cn } from "@/lib/utils";
import { EaseText } from "../shared/motion";
import {
	type AreaUnit,
	areaOrder,
	areaUnits,
	areaValue,
	figures,
	formatArea,
	formatLength,
	formatNumber,
	type LengthUnit,
	labelUnit,
	lengthUnits,
	lengthValue,
	nextArea,
	nextLength,
	type Pt,
	untangled,
} from "./geometry";
import { demoParcel, GRID_FT, parcelBounds, pathOf } from "./land";
import { Terrain } from "./Terrain";

// ---- State: the same editing rules as the app's MeasureEditor --------------------------------

type Shape = { points: Pt[]; closed: boolean };
type State = {
	shape: Shape;
	undo: Shape[];
	/** True while the page's own example is on the land. The first tap replaces it. */
	demo: boolean;
	selected: number | null;
	/** Counts finished edits, for the screen reader summary. */
	rev: number;
};
type Action =
	| { type: "frame"; shape: Shape }
	| { type: "add"; p: Pt }
	| { type: "move"; i: number; p: Pt }
	| { type: "moved"; before: Shape }
	| { type: "nudge"; i: number; p: Pt }
	| { type: "remove"; i: number }
	| { type: "select"; i: number | null }
	| { type: "close" }
	| { type: "undo" }
	| { type: "clear" }
	| { type: "untangle" };

const MAX_POINTS = 40;
const empty: Shape = { points: [], closed: false };
const initial: State = {
	shape: empty,
	undo: [],
	demo: true,
	selected: null,
	rev: 0,
};

function reduce(state: State, action: Action): State {
	const { shape } = state;
	const edit = (next: Shape, extra: Partial<State> = {}): State => ({
		shape: next,
		undo: [...state.undo, shape].slice(-100),
		demo: false,
		selected: null,
		rev: state.rev + 1,
		...extra,
	});
	switch (action.type) {
		case "frame":
			return state.demo ? { ...state, shape: action.shape } : state;
		case "add":
			// A closed shape, or the page's example, gives way to a new one.
			if (state.demo || shape.closed)
				return {
					...edit({ points: [action.p], closed: false }),
					// Undo brings the whole example back, even if the page was still drawing it.
					undo: state.demo
						? [{ points: demoParcel, closed: true }]
						: [...state.undo, shape].slice(-100),
				};
			if (shape.points.length >= MAX_POINTS) return state;
			return edit({ points: [...shape.points, action.p], closed: false });
		case "move":
			return {
				...state,
				shape: {
					...shape,
					points: shape.points.map((p, i) => (i === action.i ? action.p : p)),
				},
			};
		case "moved":
			return {
				...state,
				undo: [...state.undo, action.before].slice(-100),
				demo: false,
				rev: state.rev + 1,
			};
		case "nudge":
			return edit(
				{
					...shape,
					points: shape.points.map((p, i) => (i === action.i ? action.p : p)),
				},
				{ selected: state.selected },
			);
		case "remove": {
			if (!shape.points[action.i]) return state;
			const points = shape.points.filter((_, i) => i !== action.i);
			return edit({ points, closed: shape.closed && points.length >= 3 });
		}
		case "select":
			return { ...state, selected: action.i };
		case "close":
			if (shape.closed || shape.points.length < 3) return state;
			return edit({ ...shape, closed: true });
		case "undo": {
			const last = state.undo[state.undo.length - 1];
			if (!last) return state;
			return {
				shape: last,
				undo: state.undo.slice(0, -1),
				demo: false,
				selected: null,
				rev: state.rev + 1,
			};
		}
		case "clear":
			if (shape.points.length === 0) return state;
			return edit(empty);
		case "untangle":
			return edit({ ...shape, points: untangled(shape.points) });
	}
}

// ---- View: which part of the land is on screen, and at what scale -----------------------------

type View = { k: number; ox: number; oy: number; w: number; h: number };

const focus = {
	x: (parcelBounds.minX + parcelBounds.maxX) / 2,
	y: (parcelBounds.minY + parcelBounds.maxY) / 2,
	w: parcelBounds.maxX - parcelBounds.minX,
	h: parcelBounds.maxY - parcelBounds.minY,
};

const clamp = (v: number, lo: number, hi: number) =>
	Math.min(hi, Math.max(lo, v));
const ease = (t: number) => 1 - (1 - t) ** 4;

type Props = {
	/** Headline, supporting line and store button. Sits on the corn. */
	children: ReactNode;
	/** The store button. Beside the text on wide screens, under the readout on a phone. */
	cta: ReactNode;
	className?: string;
};

/**
 * The hero. The whole band is drawn farmland at a stated scale. Tap corners to draw a field,
 * drag them to adjust, and the card reads area and perimeter the way the app does.
 */
export function FieldDemo({ children, cta, className }: Props) {
	const [state, dispatch] = useReducer(reduce, initial);
	const [view, setView] = useState<View | null>(null);
	const [areaUnit, setAreaUnit] = useState<AreaUnit>("acres");
	const [lengthUnit, setLengthUnit] = useState<LengthUnit>("feet");
	const [cursor, setCursor] = useState<Pt | null>(null);
	const [said, setSaid] = useState("");

	const stageRef = useRef<HTMLDivElement>(null);
	const freeRef = useRef<HTMLDivElement>(null);
	const stateRef = useRef(state);
	stateRef.current = state;
	const viewRef = useRef(view);
	viewRef.current = view;
	const intro = useRef({ raf: 0, done: false });
	const press = useRef<{
		x: number;
		y: number;
		up?: { x: number; y: number };
	} | null>(null);
	const drag = useRef<{
		i: number;
		id: number;
		x: number;
		y: number;
		dx: number;
		dy: number;
		moved: boolean;
		before: Shape;
	} | null>(null);
	const helpId = useId();

	const { shape, selected } = state;
	const { points, closed } = shape;
	const f = figures(points);

	// Fit the view: keep the pasture centred in the open part of the hero.
	useLayoutEffect(() => {
		const stage = stageRef.current;
		const free = freeRef.current;
		if (!stage || !free) return;
		const measure = () => {
			const s = stage.getBoundingClientRect();
			const r = free.getBoundingClientRect();
			const wide = r.width < s.width * 0.8;
			const right = wide ? s.right : r.right;
			const fw = right - r.left;
			const padX = wide ? 250 : 64;
			const padY = wide ? 250 : 56;
			const k = clamp(
				Math.min(fw / (focus.w + padX * 2), r.height / (focus.h + padY * 2)),
				0.26,
				0.95,
			);
			const fx = r.left - s.left + fw / 2;
			const fy = r.top - s.top + r.height / 2;
			const next = {
				k,
				ox: focus.x - fx / k,
				oy: focus.y - fy / k,
				w: s.width,
				h: s.height,
			};
			setView((prev) =>
				prev &&
				Math.abs(prev.k - next.k) < 1e-4 &&
				Math.abs(prev.ox - next.ox) < 0.5 &&
				Math.abs(prev.oy - next.oy) < 0.5 &&
				prev.w === next.w &&
				prev.h === next.h
					? prev
					: next,
			);
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(stage);
		observer.observe(free);
		return () => observer.disconnect();
	}, []);

	// The one authored moment: the page walks the pasture's boundary once, corner to corner.
	useEffect(() => {
		const run = intro.current;
		run.done = false;
		const whole: Shape = { points: demoParcel, closed: true };
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			run.done = true;
			dispatch({ type: "frame", shape: whole });
			return;
		}
		const side = 560;
		const rest = 110;
		const begin = performance.now() + 450;
		const last = demoParcel.length - 1;
		const tick = (now: number) => {
			if (run.done) return;
			const t = now - begin;
			if (t >= 0) {
				const i = Math.floor(t / (side + rest));
				if (i >= last) {
					run.done = true;
					dispatch({ type: "frame", shape: whole });
					return;
				}
				const e = ease(Math.min(1, (t - i * (side + rest)) / side));
				const a = demoParcel[i];
				const b = demoParcel[i + 1];
				dispatch({
					type: "frame",
					shape: {
						points: [
							...demoParcel.slice(0, i + 1),
							{ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e },
						],
						closed: false,
					},
				});
			}
			run.raf = requestAnimationFrame(tick);
		};
		run.raf = requestAnimationFrame(tick);
		return () => {
			run.done = true;
			cancelAnimationFrame(run.raf);
		};
	}, []);

	const stopIntro = useCallback(() => {
		intro.current.done = true;
		cancelAnimationFrame(intro.current.raf);
	}, []);

	// One spoken summary per finished edit, never per drag frame.
	// biome-ignore lint/correctness/useExhaustiveDependencies: speak on rev only
	useEffect(() => {
		if (state.rev === 0) return;
		const now = figures(stateRef.current.shape.points);
		const corners = `${now.pointCount} ${now.pointCount === 1 ? "corner" : "corners"}.`;
		setSaid(
			now.hasArea
				? `${corners} ${formatNumber(areaValue(now.area, areaUnit), areaUnits[areaUnit].small)} ${areaUnits[areaUnit].spoken}. Perimeter ${formatNumber(lengthValue(now.length, lengthUnit), lengthUnits[lengthUnit].small)} ${lengthUnits[lengthUnit].spoken}.`
				: corners,
		);
	}, [state.rev]);

	const toWorld = (clientX: number, clientY: number): Pt | null => {
		const v = viewRef.current;
		const stage = stageRef.current;
		if (!v || !stage) return null;
		const r = stage.getBoundingClientRect();
		const margin = 10 / v.k;
		return {
			x: clamp(
				v.ox + (clientX - r.left) / v.k,
				v.ox + margin,
				v.ox + v.w / v.k - margin,
			),
			y: clamp(
				v.oy + (clientY - r.top) / v.k,
				v.oy + margin,
				v.oy + v.h / v.k - margin,
			),
		};
	};

	// ---- The land: tap to place a corner -------------------------------------------------------

	const onStageClick = (e: ReactMouseEvent<HTMLDivElement>) => {
		if (e.target !== e.currentTarget) return;
		const down = press.current;
		press.current = null;
		if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return;
		// A click reports whole pixels. The pointer event before it is finer, so use that.
		const fine =
			down?.up && Math.hypot(e.clientX - down.up.x, e.clientY - down.up.y) < 2
				? down.up
				: { x: e.clientX, y: e.clientY };
		const p = toWorld(fine.x, fine.y);
		if (!p) return;
		stopIntro();
		dispatch({ type: "add", p });
	};

	const onStageKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
		if (e.target !== e.currentTarget || !view) return;
		if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
			e.preventDefault();
			stopIntro();
			dispatch({ type: "undo" });
			return;
		}
		const step = e.shiftKey ? 100 : 20;
		const moves: Record<string, [number, number]> = {
			ArrowLeft: [-step, 0],
			ArrowRight: [step, 0],
			ArrowUp: [0, -step],
			ArrowDown: [0, step],
		};
		const here = cursor ?? { x: focus.x, y: focus.y };
		if (moves[e.key]) {
			e.preventDefault();
			const [dx, dy] = moves[e.key];
			setCursor({
				x: clamp(here.x + dx, view.ox + 20, view.ox + view.w / view.k - 20),
				y: clamp(here.y + dy, view.oy + 20, view.oy + view.h / view.k - 20),
			});
		} else if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			stopIntro();
			setCursor(here);
			dispatch({ type: "add", p: here });
		}
	};

	// ---- Corners: drag to adjust, tap the first to close ---------------------------------------

	const tapCorner = (i: number) => {
		const now = stateRef.current;
		if (i === 0 && !now.shape.closed && now.shape.points.length >= 3)
			dispatch({ type: "close" });
		else dispatch({ type: "select", i: now.selected === i ? null : i });
	};

	const onCornerDown = (e: ReactPointerEvent<HTMLButtonElement>, i: number) => {
		if (e.button !== 0) return;
		const v = viewRef.current;
		const p = stateRef.current.shape.points[i];
		const stage = stageRef.current;
		if (!v || !p || !stage) return;
		const r = stage.getBoundingClientRect();
		e.currentTarget.setPointerCapture(e.pointerId);
		drag.current = {
			i,
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			// Keep the corner under the finger where it was grabbed.
			dx: r.left + (p.x - v.ox) * v.k - e.clientX,
			dy: r.top + (p.y - v.oy) * v.k - e.clientY,
			moved: false,
			before: stateRef.current.shape,
		};
	};

	const onCornerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
		const d = drag.current;
		if (!d || d.id !== e.pointerId) return;
		if (!d.moved) {
			if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
			d.moved = true;
			stopIntro();
			// If the page was still walking the boundary, the drag starts from where it got to.
			d.before = stateRef.current.shape;
		}
		const p = toWorld(e.clientX + d.dx, e.clientY + d.dy);
		if (p) dispatch({ type: "move", i: d.i, p });
	};

	const onCornerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
		const d = drag.current;
		if (!d || d.id !== e.pointerId) return;
		drag.current = null;
		if (d.moved) dispatch({ type: "moved", before: d.before });
		else {
			stopIntro();
			tapCorner(d.i);
		}
	};

	const onCornerKey = (e: ReactKeyboardEvent<HTMLButtonElement>, i: number) => {
		const p = points[i];
		if (!p || !view) return;
		const step = e.shiftKey ? 50 : 10;
		const moves: Record<string, [number, number]> = {
			ArrowLeft: [-step, 0],
			ArrowRight: [step, 0],
			ArrowUp: [0, -step],
			ArrowDown: [0, step],
		};
		if (moves[e.key]) {
			e.preventDefault();
			stopIntro();
			const [dx, dy] = moves[e.key];
			dispatch({
				type: "nudge",
				i,
				p: {
					x: clamp(p.x + dx, view.ox + 20, view.ox + view.w / view.k - 20),
					y: clamp(p.y + dy, view.oy + 20, view.oy + view.h / view.k - 20),
				},
			});
		} else if (e.key === "Delete" || e.key === "Backspace") {
			e.preventDefault();
			stopIntro();
			dispatch({ type: "remove", i });
			stageRef.current?.focus();
		}
	};

	// ---- What to say ---------------------------------------------------------------------------

	const hint = state.demo
		? "Drag a corner, or tap the land to draw your own."
		: f.selfIntersecting
			? "Sides cross each other. Each loop is added up on its own."
			: points.length === 0
				? "Tap a corner of a field."
				: points.length < 3
					? "Tap the next corner."
					: closed
						? "Drag a corner to adjust. Tap the land to start again."
						: "Tap the first corner to close the shape.";

	const others = areaOrder.filter((unit) => unit !== areaUnit);
	const sideUnit = labelUnit(lengthUnit);
	const sx = (p: Pt) => (view ? (p.x - view.ox) * view.k : 0);
	const sy = (p: Pt) => (view ? (p.y - view.oy) * view.k : 0);
	const px = view ? 1 / view.k : 1;
	const box = view
		? `${view.ox} ${view.oy} ${view.w / view.k} ${view.h / view.k}`
		: "0 0 1 1";

	const sides: { a: Pt; b: Pt; metres: number; open: boolean }[] = [];
	if (points.length >= 2)
		f.sides.forEach((metres, i) => {
			sides.push({
				a: points[i],
				b: points[(i + 1) % points.length],
				metres,
				open: !closed && points.length >= 3 && i === points.length - 1,
			});
		});

	return (
		<section
			className={cn(
				"relative isolate overflow-hidden text-app-text",
				className,
			)}
		>
			<div className="ac-hero pointer-events-none mx-auto grid max-w-app grid-cols-1 grid-rows-[auto_minmax(15rem,1fr)_auto] gap-x-12 px-app-gutter pt-5 pb-4 lg:grid-cols-[minmax(0,33rem)_minmax(0,1fr)] lg:grid-rows-[auto_minmax(1.5rem,1fr)_auto] lg:pt-14 lg:pb-9">
				<div className="app-hero-enter pointer-events-auto relative z-10 self-start">
					{children}
					<div className="ac-cta mt-8 hidden lg:block">{cta}</div>
				</div>

				{/* The land. One element takes every tap that is not on a corner. */}
				<div
					ref={stageRef}
					role="application"
					// biome-ignore lint/a11y/noNoninteractiveTabindex: the land is a keyboard-operable drawing surface
					tabIndex={0}
					aria-label="A drawing of farmland seen from above. Place corners to measure a shape."
					aria-describedby={helpId}
					className="ac-stage pointer-events-auto absolute inset-0 z-0"
					onPointerDown={(e) => {
						press.current = { x: e.clientX, y: e.clientY };
					}}
					onPointerUp={(e) => {
						if (press.current)
							press.current.up = { x: e.clientX, y: e.clientY };
					}}
					onClick={onStageClick}
					onKeyDown={onStageKey}
					onFocus={(e) => {
						if (
							e.target === e.currentTarget &&
							e.currentTarget.matches(":focus-visible")
						)
							setCursor((c) => c ?? { x: focus.x, y: focus.y });
					}}
					onBlur={(e) => {
						if (e.target === e.currentTarget) setCursor(null);
					}}
				>
					<svg
						viewBox={box}
						preserveAspectRatio="none"
						aria-hidden="true"
						className="pointer-events-none absolute inset-0 size-full"
					>
						<Terrain />
						{view && <Grid view={view} />}
					</svg>

					{view && (
						<svg
							viewBox={box}
							preserveAspectRatio="none"
							aria-hidden="true"
							className="pointer-events-none absolute inset-0 size-full"
						>
							{points.length >= 3 && (
								<path
									d={pathOf(points, true)}
									fill="var(--ac-tape)"
									fillOpacity="0.22"
								/>
							)}
							{sides.map((side, i) => (
								<g key={i}>
									<line
										x1={side.a.x}
										y1={side.a.y}
										x2={side.b.x}
										y2={side.b.y}
										stroke="#1a0d00"
										strokeOpacity={side.open ? 0 : 0.4}
										strokeWidth={6.5 * px}
										strokeLinecap="round"
									/>
									<line
										x1={side.a.x}
										y1={side.a.y}
										x2={side.b.x}
										y2={side.b.y}
										stroke="var(--ac-tape)"
										strokeWidth={3.5 * px}
										strokeLinecap="round"
										strokeDasharray={
											side.open ? `${1 * px} ${9 * px}` : undefined
										}
									/>
								</g>
							))}
						</svg>
					)}

					{view && (
						<div className="pointer-events-none absolute inset-0">
							{sides.map((side, i) => {
								const length = Math.hypot(
									sx(side.b) - sx(side.a),
									sy(side.b) - sy(side.a),
								);
								if (length < 64 || side.open) return null;
								return (
									<span
										key={i}
										className="ac-side"
										style={{
											transform: `translate(${(sx(side.a) + sx(side.b)) / 2}px, ${(sy(side.a) + sy(side.b)) / 2}px) translate(-50%, -50%)`,
										}}
									>
										{formatLength(side.metres, sideUnit)}
									</span>
								);
							})}
							{points.map((p, i) => (
								<button
									key={i}
									type="button"
									data-corner={i}
									data-selected={selected === i}
									data-close={i === 0 && !closed && points.length >= 3}
									aria-label={
										i === 0 && !closed && points.length >= 3
											? "Corner 1. Press Enter to close the shape. Arrow keys move it."
											: `Corner ${i + 1} of ${points.length}. Arrow keys move it. Delete removes it.`
									}
									className="ac-handle pointer-events-auto"
									style={{
										transform: `translate(${sx(p)}px, ${sy(p)}px)`,
									}}
									onPointerDown={(e) => onCornerDown(e, i)}
									onPointerMove={onCornerMove}
									onPointerUp={onCornerUp}
									onPointerCancel={() => {
										drag.current = null;
									}}
									onClick={(e) => {
										e.stopPropagation();
										// Pointer taps are handled on pointer up. This is the keyboard.
										if (e.detail === 0) {
											stopIntro();
											tapCorner(i);
										}
									}}
									onKeyDown={(e) => onCornerKey(e, i)}
								>
									<span />
								</button>
							))}
							{cursor && (
								<svg
									aria-hidden="true"
									viewBox="0 0 44 44"
									className="absolute -top-[22px] -left-[22px] size-11"
									style={{
										transform: `translate(${sx(cursor)}px, ${sy(cursor)}px)`,
									}}
								>
									<path
										d="M22 2v14M22 28v14M2 22h14M28 22h14"
										stroke="#000"
										strokeOpacity="0.5"
										strokeWidth="5"
										strokeLinecap="round"
									/>
									<path
										d="M22 2v14M22 28v14M2 22h14M28 22h14"
										stroke="#fff"
										strokeWidth="2.5"
										strokeLinecap="round"
									/>
								</svg>
							)}
						</div>
					)}
				</div>

				{/* The open part of the hero. The view centres the pasture here. */}
				<div
					ref={freeRef}
					aria-hidden="true"
					className="lg:col-start-2 lg:row-span-3 lg:row-start-1"
				/>

				{/* The readout, laid out like the result card in the app. */}
				<div className="ac-card pointer-events-auto relative z-10 w-full max-w-[27rem] self-end justify-self-center px-4 pt-3 pb-1 sm:p-5 sm:pb-2.5 lg:col-start-1 lg:row-start-3 lg:justify-self-start">
					<p className="text-app-label text-(--ac-card-muted) sm:text-app-small">
						{hint}
					</p>
					<div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
						<button
							type="button"
							className="ac-figure -mx-1 rounded-md px-1 text-[clamp(1.875rem,9vw,2.375rem)] sm:text-[3.25rem]"
							aria-label={`${formatArea(f.area, areaUnit)}, ${areaUnits[areaUnit].spoken}. Change unit.`}
							data-readout="area"
							onClick={() => setAreaUnit(nextArea)}
						>
							<EaseText unit={areaUnit} value={formatArea(f.area, areaUnit)} />
						</button>
						<button
							type="button"
							className="-mx-1 min-h-11 rounded-md px-1 text-[0.875rem] font-semibold tabular-nums sm:text-app-body"
							aria-label={`${f.hasArea ? "Perimeter" : "Length"} ${formatLength(f.length, lengthUnit)}, ${lengthUnits[lengthUnit].spoken}. Change unit.`}
							data-readout="perimeter"
							onClick={() => setLengthUnit(nextLength)}
						>
							{f.hasArea ? "Perimeter" : "Length"}{" "}
							<EaseText
								unit={lengthUnit}
								value={formatLength(f.length, lengthUnit)}
							/>
						</button>
					</div>
					<p
						className="text-app-label text-(--ac-card-muted) tabular-nums sm:text-app-small"
						data-readout="others"
					>
						{others.map((unit) => formatArea(f.area, unit)).join(" · ")}
					</p>
					<div className="mt-2 flex flex-wrap items-center gap-x-1 border-t border-black/10 pt-1">
						<button
							type="button"
							className="ac-action -ml-3"
							disabled={state.undo.length === 0}
							onClick={() => {
								stopIntro();
								dispatch({ type: "undo" });
							}}
						>
							<Icon d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
							Undo
						</button>
						<button
							type="button"
							className="ac-action"
							disabled={points.length === 0}
							onClick={() => {
								stopIntro();
								dispatch({ type: "clear" });
							}}
						>
							<Icon d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
							Clear
						</button>
						{f.selfIntersecting && (
							<button
								type="button"
								className="ac-action"
								onClick={() => dispatch({ type: "untangle" })}
							>
								<Icon d="M4 7h4l8 10h4M4 17h4l8-10h4M17 4l3 3-3 3M17 14l3 3-3 3" />
								Fix order
							</button>
						)}
						{selected != null && points[selected] && (
							<button
								type="button"
								className="ac-action"
								onClick={() => dispatch({ type: "remove", i: selected })}
							>
								<Icon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8 12h8" />
								Delete corner
							</button>
						)}
						<p className="ml-auto flex items-center gap-2 py-2 text-app-label text-(--ac-card-muted) lg:hidden">
							<ScaleBar width={view ? GRID_FT * view.k : 36} />
							100 ft
						</p>
					</div>
				</div>
			</div>

			<div className="app-hero-cta relative z-10 px-app-gutter pb-6 lg:hidden">
				{cta}
			</div>

			{/* Map furniture: the scale, and what this land is. */}
			<p className="ac-chip pointer-events-none absolute right-4 bottom-4 z-10 hidden items-center gap-3 rounded-lg px-3 py-2 text-app-label lg:flex">
				<ScaleBar width={view ? GRID_FT * view.k : 50} />
				One grid square is 100 ft. This land is a drawing.
			</p>
			<p className="sr-only lg:hidden">
				One grid square is 100 ft. This land is a drawing.
			</p>
			<p id={helpId} className="sr-only">
				Tap or click the land to place a corner. Area and perimeter update as
				you go. With a keyboard, move the crosshair with the arrow keys and
				press Enter to place a corner. Tab to a corner and move it with the
				arrow keys.
			</p>
			<p aria-live="polite" className="sr-only">
				{said}
			</p>
		</section>
	);
}

/** The 100 ft grid over the land. Every fifth line is a little stronger. */
function Grid({ view }: { view: View }) {
	const x0 = Math.ceil(view.ox / GRID_FT) * GRID_FT;
	const y0 = Math.ceil(view.oy / GRID_FT) * GRID_FT;
	const x1 = view.ox + view.w / view.k;
	const y1 = view.oy + view.h / view.k;
	let minor = "";
	let major = "";
	for (let x = x0; x <= x1; x += GRID_FT) {
		const d = `M${x} ${view.oy}V${y1}`;
		if (x % 500 === 0) major += d;
		else minor += d;
	}
	for (let y = y0; y <= y1; y += GRID_FT) {
		const d = `M${view.ox} ${y}H${x1}`;
		if (y % 500 === 0) major += d;
		else minor += d;
	}
	return (
		<g fill="none" stroke="#fff" strokeWidth={1 / view.k}>
			<path d={minor} strokeOpacity="0.085" />
			<path d={major} strokeOpacity="0.2" />
		</g>
	);
}

/** A bar exactly as long as 100 ft on the drawing at the current scale. */
function ScaleBar({ width }: { width: number }) {
	const w = Math.round(width);
	return (
		<svg
			aria-hidden="true"
			width={w + 2}
			height="10"
			viewBox={`0 0 ${w + 2} 10`}
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
		>
			<path d={`M1 1v8M${w + 1} 1v8M1 5h${w}`} />
		</svg>
	);
}

function Icon({ d }: { d: string }) {
	return (
		<svg
			aria-hidden="true"
			width="22"
			height="22"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.9"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={d} />
		</svg>
	);
}
