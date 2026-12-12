import { MinusIcon, PlusIcon, TrackPreviousIcon } from "@radix-ui/react-icons";
import {
	type CSSProperties,
	type KeyboardEvent,
	type ReactNode,
	useCallback,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from "react";
import {
	adjustFont,
	adjustSpeed,
	defaults,
	fontRange,
	fontStep,
	keyStepLines,
	type Line,
	lineAt,
	lineOfWord,
	pointsPerSecond,
	readingLine,
	scrollStep,
	speedRange,
	wordsPerMinute,
} from "./rules";

type Phase = "countdown" | "playing" | "paused" | "finished";

type Engine = {
	/** Distance scrolled, in px. 0 puts the first line on the reading line. */
	offset: number;
	/** The offset that puts the last line on the reading line. */
	max: number;
	lineHeight: number;
	readingY: number;
	/** Top of the first line inside the script element. */
	base: number;
	lines: Line[];
	current: number;
	playing: boolean;
	speed: number;
	last: number;
	raf: number;
	glide: { from: number; to: number; start: number } | null;
	scrubbing: boolean;
	inView: boolean;
	heldByView: boolean;
};

const prefersReduced = () =>
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const glideMs = 280;
const scrubSteps = 1000;

type Props = {
	/** The script, one paragraph per entry. */
	paragraphs: string[];
	/** The stable part of the hero: headline, supporting line, store button. */
	children: ReactNode;
	fullScreenButton?: ReactNode;
};

/**
 * The hero: a working prompter. The script is real text in the page. It moves on a transform at
 * the app's speed (speed / 10 lines a second), the line on the reading line is lit, and Mirror
 * flips it the way the app does for teleprompter glass. It uses no microphone and no sound.
 */
export function Prompter({ paragraphs, children, fullScreenButton }: Props) {
	const demo = !fullScreenButton;
	const [speed, setSpeed] = useState(defaults.speed);
	const [fontSize, setFontSize] = useState(defaults.fontSize);
	const [mirrored, setMirrored] = useState(false);
	const [phase, setPhase] = useState<Phase>("paused");
	const [count, setCount] = useState(0);
	const [travel, setTravel] = useState({ distance: 0, lineHeight: 0 });

	const rootRef = useRef<HTMLDivElement>(null);
	const windowRef = useRef<HTMLDivElement>(null);
	const scriptRef = useRef<HTMLDivElement>(null);
	const scrubRef = useRef<HTMLInputElement>(null);
	const wordsRef = useRef<HTMLElement[]>([]);
	const countdownRef = useRef(0);
	const engine = useRef<Engine>({
		offset: 0,
		max: 0,
		lineHeight: 0,
		readingY: 0,
		base: 0,
		lines: [],
		current: -1,
		playing: false,
		speed: defaults.speed,
		last: 0,
		raf: 0,
		glide: null,
		scrubbing: false,
		inView: true,
		heldByView: false,
	});

	const words = useMemo(
		() => paragraphs.map((p) => p.split(" ")),
		[paragraphs],
	);
	const wordCount = useMemo(
		() => words.reduce((n, p) => n + p.length, 0),
		[words],
	);

	/** Move the text and light the line on the reading line. Touches the DOM, not React. */
	const paint = useCallback(() => {
		const e = engine.current;
		const el = scriptRef.current;
		if (!el) return;
		el.style.transform = `translate3d(0, ${(e.readingY - e.base - e.offset).toFixed(2)}px, 0)`;
		const index = lineAt(e.lines, e.offset, e.lineHeight);
		if (index !== e.current) {
			const all = e.current === -1;
			const from = all ? 0 : Math.min(e.current, index);
			const to = all ? e.lines.length - 1 : Math.max(e.current, index);
			for (let i = from; i <= to; i++) {
				const line = e.lines[i];
				if (!line) continue;
				const state = i < index ? "read" : i === index ? "now" : "next";
				for (let w = line.first; w <= line.last; w++)
					wordsRef.current[w].dataset.s = state;
			}
			e.current = index;
			scrubRef.current?.setAttribute(
				"aria-valuetext",
				`Line ${index + 1} of ${e.lines.length}`,
			);
		}
		const scrub = scrubRef.current;
		if (scrub) {
			const part = e.max > 0 ? e.offset / e.max : 0;
			scrub.style.setProperty("--cue-progress", `${(part * 100).toFixed(2)}%`);
			if (!e.scrubbing) scrub.value = String(Math.round(part * scrubSteps));
		}
	}, []);

	const frame = useCallback(
		(now: number) => {
			const e = engine.current;
			const dt = e.last ? Math.min((now - e.last) / 1000, 0.1) : 0;
			e.last = now;
			if (e.glide) {
				const t = Math.min(1, (now - e.glide.start) / glideMs);
				e.offset =
					e.glide.from + (e.glide.to - e.glide.from) * (1 - (1 - t) ** 4);
				if (t >= 1) e.glide = null;
			} else if (e.playing && !e.scrubbing) {
				e.offset = scrollStep(
					e.offset,
					dt,
					pointsPerSecond(e.speed, e.lineHeight),
					e.max,
				);
				if (e.offset >= e.max) {
					e.playing = false;
					setPhase("finished");
				}
			}
			paint();
			if (e.playing || e.glide) {
				e.raf = requestAnimationFrame(frame);
			} else {
				e.raf = 0;
				e.last = 0;
			}
		},
		[paint],
	);

	const run = useCallback(() => {
		const e = engine.current;
		if (!e.raf) {
			e.last = 0;
			e.raf = requestAnimationFrame(frame);
		}
	}, [frame]);

	/** Read the laid-out lines back from the browser. Keeps the line being read in place. */
	const measure = useCallback(() => {
		const e = engine.current;
		const el = scriptRef.current;
		const win = windowRef.current;
		if (!el || !win) return;
		if (!wordsRef.current.length)
			wordsRef.current = Array.from(
				el.querySelectorAll<HTMLElement>("[data-w]"),
			);
		const anchor = e.lines[e.current]?.first ?? 0;
		const lineHeight = Number.parseFloat(getComputedStyle(el).lineHeight);
		if (!Number.isFinite(lineHeight) || lineHeight <= 0) return;
		const lines: Line[] = [];
		let top = Number.NEGATIVE_INFINITY;
		wordsRef.current.forEach((word, i) => {
			// offsetTop is the top of the glyph box. The line box is centred on it.
			const lineTop = word.offsetTop - (lineHeight - word.offsetHeight) / 2;
			if (lineTop - top > lineHeight * 0.5) {
				lines.push({ top: lineTop, first: i, last: i });
				top = lineTop;
			} else {
				lines[lines.length - 1].last = i;
			}
		});
		if (!lines.length) return;
		const base = lines[0].top;
		for (const line of lines) line.top -= base;
		const atTop = e.offset === 0;
		e.base = base;
		e.lines = lines;
		e.lineHeight = lineHeight;
		e.max = lines[lines.length - 1].top;
		e.readingY = Math.round(win.clientHeight * readingLine);
		e.offset = atTop
			? 0
			: Math.min(lines[lineOfWord(lines, anchor)].top, e.max);
		e.current = -1;
		e.glide = null;
		const root = rootRef.current;
		root?.style.setProperty("--cue-reading-y", `${e.readingY}px`);
		root?.style.setProperty("--cue-line", `${lineHeight}px`);
		paint();
		setTravel((t) =>
			t.distance === e.max && t.lineHeight === lineHeight
				? t
				: { distance: e.max, lineHeight },
		);
	}, [paint]);

	const stopCountdown = useCallback(() => {
		window.clearInterval(countdownRef.current);
		countdownRef.current = 0;
	}, []);

	const play = useCallback(() => {
		const e = engine.current;
		stopCountdown();
		if (e.offset >= e.max - 1) e.offset = 0;
		setPhase("playing");
		if (!e.inView) {
			e.heldByView = true;
			paint();
			return;
		}
		e.playing = true;
		run();
	}, [paint, run, stopCountdown]);

	const pause = useCallback(() => {
		const e = engine.current;
		stopCountdown();
		e.playing = false;
		e.heldByView = false;
		setPhase("paused");
	}, [stopCountdown]);

	const toggle = useCallback(() => {
		if (phase === "playing" || phase === "countdown") pause();
		else play();
	}, [phase, pause, play]);

	const restart = useCallback(() => {
		const e = engine.current;
		e.offset = 0;
		e.glide = null;
		setPhase((p) => (p === "finished" ? "paused" : p));
		paint();
	}, [paint]);

	/** Move by whole lines, like the app's arrow keys. */
	const step = useCallback(
		(lines: number) => {
			const e = engine.current;
			const from = e.glide ? e.glide.to : e.offset;
			const to = Math.min(Math.max(0, from + lines * e.lineHeight), e.max);
			if (prefersReduced()) {
				e.offset = to;
				paint();
			} else {
				e.glide = { from: e.offset, to, start: performance.now() };
				run();
			}
			if (to < e.max) setPhase((p) => (p === "finished" ? "paused" : p));
		},
		[paint, run],
	);

	const changeSpeed = useCallback((by: number) => {
		setSpeed((s) => {
			const next = adjustSpeed(s, by);
			engine.current.speed = next;
			return next;
		});
	}, []);

	useEffect(() => {
		if (demo || !paragraphs.length) return;
		pause();
		engine.current.offset = 0;
		wordsRef.current = [];
		measure();
	}, [demo, paragraphs, pause, measure]);

	// Lay out, then keep up with resizes, the font arriving and the text size control.
	useEffect(() => {
		const el = scriptRef.current;
		const win = windowRef.current;
		if (!el || !win) return;
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(el);
		observer.observe(win);
		document.fonts?.ready.then(measure);
		return () => observer.disconnect();
	}, [measure]);

	// The first run starts by itself after the app's default countdown, unless the visitor
	// asked for less motion. Then it stays paused until they press play.
	useEffect(() => {
		if (demo && !prefersReduced()) {
			let left = defaults.countdown;
			setCount(left);
			setPhase("countdown");
			countdownRef.current = window.setInterval(() => {
				left -= 1;
				if (left > 0) setCount(left);
				else play();
			}, 1000);
		}
		return () => {
			stopCountdown();
			const e = engine.current;
			e.playing = false;
			cancelAnimationFrame(e.raf);
			e.raf = 0;
		};
	}, [demo, play, stopCountdown]);

	// Hold the scroll while the hero is off screen, and pick it up again on return.
	useEffect(() => {
		const root = rootRef.current;
		if (!root) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				const e = engine.current;
				e.inView = entry.isIntersecting;
				if (!e.inView && e.playing) {
					e.playing = false;
					e.heldByView = true;
				} else if (e.inView && e.heldByView) {
					e.heldByView = false;
					e.playing = true;
					run();
				}
			},
			{ threshold: 0.2 },
		);
		observer.observe(root);
		return () => observer.disconnect();
	}, [run]);

	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.target instanceof HTMLTextAreaElement) return;
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		const onScrub = event.target === scrubRef.current;
		switch (event.key) {
			case "ArrowDown":
			case "ArrowRight":
			case "PageDown":
				step(keyStepLines);
				break;
			case "ArrowUp":
			case "ArrowLeft":
			case "PageUp":
				step(-keyStepLines);
				break;
			case "+":
			case "=":
				changeSpeed(1);
				break;
			case "-":
				changeSpeed(-1);
				break;
			case " ":
			case "Enter":
				if (!onScrub) return;
				toggle();
				break;
			default:
				return;
		}
		event.preventDefault();
	};

	const onScrub = (value: number) => {
		const e = engine.current;
		e.glide = null;
		e.offset = (value / scrubSteps) * e.max;
		if (e.offset < e.max) setPhase((p) => (p === "finished" ? "paused" : p));
		paint();
	};

	const linesPerSecond = speed / 10;
	const pace = wordsPerMinute(
		wordCount,
		travel.distance,
		pointsPerSecond(speed, travel.lineHeight),
	);
	const rolling = phase === "playing" || phase === "countdown";
	const status =
		phase === "countdown"
			? `Starts in ${count}`
			: phase === "playing"
				? "Scrolling"
				: phase === "finished"
					? "End of script"
					: "Paused";

	let wordIndex = 0;
	return (
		<div
			ref={rootRef}
			className="cue-prompter"
			style={{ "--cue-pt": fontSize } as CSSProperties}
			onKeyDown={onKeyDown}
		>
			<div className={demo ? "app-hero-enter cue-lower" : "cue-lower"}>
				{children}
			</div>

			<div className="cue-lensbar">
				<Lens />
				<p className="cue-status">
					<span className="cue-tally" data-on={rolling} aria-hidden="true" />
					{status}
				</p>
			</div>

			{phase === "countdown" && (
				<span key={count} className="cue-count" aria-hidden="true">
					{count}
				</span>
			)}

			<div
				ref={windowRef}
				className="cue-window"
				onClick={() => {
					if (window.getSelection()?.isCollapsed ?? true) toggle();
				}}
			>
				<div className="cue-flip" data-mirrored={mirrored}>
					<span className="cue-pointer" aria-hidden="true" />
					<div ref={scriptRef} className="cue-script">
						{words.map((paragraph, p) => (
							<p key={p}>
								{paragraph.map((word, w) => {
									const key = wordIndex++;
									return (
										<span key={key}>
											<span data-w="">{word}</span>
											{w < paragraph.length - 1 ? " " : null}
										</span>
									);
								})}
							</p>
						))}
					</div>
				</div>
			</div>

			<input
				ref={scrubRef}
				className="cue-scrub"
				type="range"
				min={0}
				max={scrubSteps}
				step={1}
				defaultValue={0}
				aria-label="Script position"
				onChange={(event) => onScrub(Number(event.currentTarget.value))}
				onPointerDown={() => {
					engine.current.scrubbing = true;
				}}
				onPointerUp={() => {
					engine.current.scrubbing = false;
				}}
				onPointerCancel={() => {
					engine.current.scrubbing = false;
				}}
			/>

			<div className="cue-panel" role="group" aria-label="Prompter controls">
				<div className="cue-row">
					<Stepper
						label="Text"
						value={fontSize}
						less="Smaller text"
						more="Larger text"
						atMin={fontSize <= fontRange.min}
						atMax={fontSize >= fontRange.max}
						onLess={() => setFontSize((s) => adjustFont(s, -fontStep))}
						onMore={() => setFontSize((s) => adjustFont(s, fontStep))}
					/>
					<button
						type="button"
						className="cue-play"
						aria-label={rolling ? "Pause" : "Play"}
						onClick={toggle}
					>
						{rolling ? <PauseIcon /> : <PlayIcon />}
					</button>
					<Stepper
						label="Speed"
						value={speed}
						less="Slower"
						more="Faster"
						atMin={speed <= speedRange.min}
						atMax={speed >= speedRange.max}
						onLess={() => changeSpeed(-1)}
						onMore={() => changeSpeed(1)}
					/>
				</div>
				<div className="cue-row">
					<button
						type="button"
						className="cue-chip"
						aria-pressed={mirrored}
						onClick={() => setMirrored((on) => !on)}
					>
						<MirrorIcon />
						Mirror
					</button>
					<button type="button" className="cue-chip" onClick={restart}>
						<TrackPreviousIcon />
						Restart
					</button>
					{fullScreenButton}
				</div>
				<p className="cue-readout">
					{linesPerSecond} {linesPerSecond === 1 ? "line" : "lines"} a second
					{pace > 0 && `, about ${pace} words a minute`}
				</p>
			</div>
		</div>
	);
}

function Stepper(props: {
	label: string;
	value: number;
	less: string;
	more: string;
	atMin: boolean;
	atMax: boolean;
	onLess: () => void;
	onMore: () => void;
}) {
	return (
		<div className="cue-stepper" role="group" aria-label={props.label}>
			<span className="cue-stepper-label" aria-hidden="true">
				{props.label}
			</span>
			<div className="cue-stepper-row">
				<button
					type="button"
					aria-label={props.less}
					disabled={props.atMin}
					onClick={props.onLess}
				>
					<MinusIcon />
				</button>
				<output>{props.value}</output>
				<button
					type="button"
					aria-label={props.more}
					disabled={props.atMax}
					onClick={props.onMore}
				>
					<PlusIcon />
				</button>
			</div>
		</div>
	);
}

/** Solid play and pause marks, like the app's. */
function PlayIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
			<path d="M8 4.6v14.8a1 1 0 0 0 1.52.85l12.1-7.4a1 1 0 0 0 0-1.7L9.52 3.75A1 1 0 0 0 8 4.6z" />
		</svg>
	);
}

function PauseIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
			<rect x="5.5" y="4" width="4.5" height="16" rx="1.2" />
			<rect x="14" y="4" width="4.5" height="16" rx="1.2" />
		</svg>
	);
}

/** Two triangles facing each other across a centre line, in the Radix 15 px grid. */
function MirrorIcon() {
	return (
		<svg
			width="15"
			height="15"
			viewBox="0 0 15 15"
			fill="none"
			aria-hidden="true"
		>
			<path d="M7.5 1v13" stroke="currentColor" strokeLinecap="round" />
			<path d="M5.5 3.5v8h-4z" fill="currentColor" />
			<path d="M9.5 3.5v8h4z" stroke="currentColor" strokeLinejoin="round" />
		</svg>
	);
}

/** The front camera the script sits beside. Drawn, small, and still. */
function Lens() {
	const id = useId();
	return (
		<svg className="cue-lens" viewBox="0 0 64 64" aria-hidden="true">
			<defs>
				<radialGradient id={id} cx="38%" cy="34%" r="70%">
					<stop offset="0" stopColor="#2a3a52" />
					<stop offset="0.55" stopColor="#0d131d" />
					<stop offset="1" stopColor="#020305" />
				</radialGradient>
			</defs>
			<circle cx="32" cy="32" r="31" fill="#0c0c0c" stroke="#3b3a36" />
			<circle cx="32" cy="32" r="24.5" fill="#050505" stroke="#262522" />
			<circle cx="32" cy="32" r="17" fill={`url(#${id})`} />
			<circle cx="32" cy="32" r="8" fill="#010102" stroke="#1c2738" />
			<ellipse
				cx="25.5"
				cy="24.5"
				rx="4.2"
				ry="2.4"
				transform="rotate(-38 25.5 24.5)"
				fill="#dfe8f5"
				opacity="0.5"
			/>
			<circle cx="38.5" cy="39" r="1.3" fill="#dfe8f5" opacity="0.28" />
		</svg>
	);
}
