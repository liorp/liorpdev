import { animate, motion, useMotionValue, useTransform } from "motion/react";
import {
	type CSSProperties,
	type RefObject,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { cn } from "@/lib/utils";

/** The longest slide, in inches. A longer move dissolves to the new place instead. */
const TRAVEL = 4;
/** How far a dissolved blade drifts into place, in inches. */
const DRIFT = 0.125;
/** The blade waits this long after the last change, so it moves once per number, not per key. */
const SETTLE = 450;
/** Seconds for one blade to dissolve into the next. */
const DISSOLVE = 0.55;
/** Ease out, with no overshoot. */
const EASE = [0.22, 0.61, 0.36, 1] as const;
const MAX_INCHES = 9999 * 12;
/** Room above and below the blade for its shadow and for the offcut to drop. */
const BLEED = 28;

const stillMotion = () =>
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A blade on show. A far move gets a new id, so the old blade and the new one dissolve. */
type Place = { id: number; at: number; from?: number };

type Props = {
	/** Where the mark sits on the blade, in inches. Drawing only. null holds the last place. */
	inches: number | null;
	/** True after "=": the blade is cut at the mark and the offcut drops. */
	cut: boolean;
	/** The mark lines up with the center of this element. */
	anchor: RefObject<HTMLElement | null>;
	/** What the tape shows, for screen readers. */
	label: string;
	className?: string;
};

/**
 * A tape measure blade drawn to scale: sixteenth ticks, inch numerals, a box at every foot, red
 * at every 16 in stud center and a diamond every 19.2 in. It slides so the value sits at the mark.
 */
export function Tape({ inches, cut, anchor, label, className }: Props) {
	const root = useRef<HTMLDivElement>(null);
	const [dims, setDims] = useState({ width: 0, mark: 0 });
	/** Where the readout wants the mark. */
	const [wanted, setWanted] = useState(0);
	/** The blade on show, and the one it is dissolving from. */
	const [place, setPlace] = useState<Place>({ id: 0, at: 0 });
	const [last, setLast] = useState<Place | null>(null);
	/** True while the blade slides. The cut waits for it to stop. */
	const [sliding, setSliding] = useState(false);
	if (inches !== null) {
		const next = Math.min(Math.max(inches, 0), MAX_INCHES);
		if (next !== wanted) setWanted(next);
	}

	useLayoutEffect(() => {
		const el = root.current;
		if (!el) return;
		const measure = () => {
			const box = el.getBoundingClientRect();
			const a = anchor.current?.getBoundingClientRect();
			const mark = Math.round(
				a ? a.left + a.width / 2 - box.left : box.width / 2,
			);
			setDims((prev) =>
				prev.width === box.width && prev.mark === mark
					? prev
					: { width: box.width, mark },
			);
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(el);
		if (anchor.current) observer.observe(anchor.current);
		return () => observer.disconnect();
	}, [anchor]);

	// Follow the readout once it rests. "=" and clear do not wait.
	useEffect(() => {
		if (wanted === place.at) return;
		const still = stillMotion();
		const move = () => {
			if (still || Math.abs(wanted - place.at) <= TRAVEL) {
				setPlace({ ...place, at: wanted });
				return;
			}
			setLast(place);
			setPlace({ id: place.id + 1, at: wanted, from: place.at });
		};
		if (still || cut || wanted === 0) {
			move();
			return;
		}
		const timer = window.setTimeout(move, SETTLE);
		return () => window.clearTimeout(timer);
	}, [wanted, place, cut]);

	// The old blade leaves once the dissolve is over.
	useEffect(() => {
		if (!last) return;
		const timer = window.setTimeout(() => setLast(null), DISSOLVE * 1000);
		return () => window.clearTimeout(timer);
	}, [last]);

	const { width, mark } = dims;
	const ppi = width < 640 ? 80 : 96;
	const settled = !sliding && !last && wanted === place.at;
	const severed = cut && place.at > 0 && settled;
	// A longer blade fades in over the old one. A shorter one shows as the old one fades out.
	const growing = last !== null && place.at > last.at;

	return (
		<div
			ref={root}
			role="img"
			aria-label={label}
			className={cn("oc-tape relative h-[70px] sm:h-[104px]", className)}
			style={{ "--in": `${ppi}px` } as CSSProperties}
		>
			{width > 0 && (
				<>
					{last && (
						<Blade
							key={last.id}
							place={last}
							width={width}
							mark={mark}
							ppi={ppi}
							fade={growing ? undefined : "out"}
						/>
					)}
					<Blade
						key={place.id}
						place={place}
						width={width}
						mark={mark}
						ppi={ppi}
						severed={severed}
						fade={growing ? "in" : undefined}
						onSliding={setSliding}
					/>
					{place.at > 0 && !severed && (
						<div
							className="oc-line absolute inset-y-0 z-[2]"
							style={{ left: mark }}
						/>
					)}
					{severed ? (
						<div
							className="oc-kerf absolute z-[2]"
							style={{ left: mark + 2 }}
						/>
					) : (
						<svg
							className="absolute -top-5 z-[2]"
							style={{ left: mark - 9 }}
							width="20"
							height="15"
							viewBox="0 0 20 15"
							fill="none"
							aria-hidden="true"
						>
							<path
								d="M2 2 10 13 18 2"
								stroke="currentColor"
								strokeWidth="2.5"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</svg>
					)}
				</>
			)}
		</div>
	);
}

/** One blade, with its mark at `place.at`. It slides when that changes by a little. */
function Blade({
	place,
	width,
	mark,
	ppi,
	severed = false,
	fade,
	onSliding,
}: {
	place: Place;
	width: number;
	mark: number;
	ppi: number;
	severed?: boolean;
	/** "in" fades this blade in over the old one. "out" fades the old one away. */
	fade?: "in" | "out";
	onSliding?: (sliding: boolean) => void;
}) {
	const { at: target, from } = place;
	const firstInch = Math.max(
		0,
		Math.floor(target) - TRAVEL - Math.ceil(mark / ppi) - 1,
	);
	const lastInch =
		Math.ceil(target) + TRAVEL + Math.ceil((width - mark) / ppi) + 1;

	const x = useMotionValue(0);
	const xOffcut = useTransform(x, (v) => v - mark);
	// A dissolved blade starts a little short of its place and drifts in.
	const shown = useRef(
		from === undefined
			? target
			: Math.max(0, target + (from < target ? -DRIFT : DRIFT)),
	);
	const report = useRef(onSliding);
	report.current = onSliding;

	useLayoutEffect(() => {
		const at = (p: number) => mark - (p - firstInch) * ppi;
		const start = Math.max(
			0,
			Math.min(Math.max(shown.current, target - TRAVEL), target + TRAVEL),
		);
		if (stillMotion() || start === target) {
			x.set(at(target));
			shown.current = target;
			report.current?.(false);
			return;
		}
		x.set(at(start));
		report.current?.(true);
		const controls = animate(x, at(target), {
			duration: Math.min(0.9, DISSOLVE + Math.abs(target - start) / 10),
			ease: EASE,
			onUpdate: (v) => {
				shown.current = firstInch + (mark - v) / ppi;
			},
			onComplete: () => report.current?.(false),
		});
		return () => controls.stop();
	}, [target, mark, ppi, firstInch, x]);

	const marks = useMemo(
		() => <Marks first={firstInch} last={lastInch} ppi={ppi} />,
		[firstInch, lastInch, ppi],
	);
	const stripStyle = { width: (lastInch - firstInch) * ppi };

	return (
		<motion.div
			className={cn("absolute inset-0", fade === "out" && "z-[1]")}
			initial={fade === "in" ? { opacity: 0 } : false}
			animate={{ opacity: fade === "out" ? 0 : 1 }}
			transition={{ duration: DISSOLVE, ease: EASE }}
		>
			<div
				className="absolute left-0 overflow-hidden"
				style={{ width: mark, top: -BLEED, bottom: -BLEED }}
			>
				<motion.div
					className="absolute left-0"
					style={{ ...stripStyle, x, top: BLEED, bottom: BLEED }}
				>
					{marks}
				</motion.div>
			</div>
			<div
				className="absolute right-0 overflow-hidden"
				style={{ left: mark, top: -BLEED, bottom: -BLEED }}
			>
				<div className={cn("oc-offcut absolute inset-0", severed && "is-cut")}>
					<motion.div
						className="absolute left-0"
						style={{ ...stripStyle, x: xOffcut, top: BLEED, bottom: BLEED }}
					>
						{marks}
					</motion.div>
				</div>
			</div>
		</motion.div>
	);
}

function Marks({
	first,
	last,
	ppi,
}: {
	first: number;
	last: number;
	ppi: number;
}) {
	const marks = [];
	for (let i = Math.max(1, first); i <= last; i++) {
		const style = { left: (i - first) * ppi + 1 };
		if (i % 12 === 0)
			marks.push(
				<span key={i} className="oc-num oc-foot" style={style}>
					{i / 12}
					<span>F</span>
				</span>,
			);
		else
			marks.push(
				<span
					key={i}
					className={i % 16 === 0 ? "oc-num oc-stud" : "oc-num"}
					style={style}
				>
					{i}
				</span>,
			);
	}
	// A black diamond every 19.2 in: five joist or truss bays in 8 ft.
	const diamonds = [];
	for (let k = Math.max(1, Math.ceil(first / 19.2)); k * 19.2 <= last; k++)
		diamonds.push(
			<span
				key={k}
				className="oc-diamond"
				style={{ left: (k * 19.2 - first) * ppi + 1 }}
			/>,
		);
	return (
		<div className="oc-blade">
			<div className="oc-ticks" />
			{first === 0 && (
				<>
					<span className="oc-hook-plate" />
					<span className="oc-hook-lip" />
				</>
			)}
			{marks}
			{diamonds}
		</div>
	);
}
