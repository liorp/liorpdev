import { animate, motion, useMotionValue, useTransform } from "motion/react";
import {
	type CSSProperties,
	type RefObject,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { cn } from "@/lib/utils";

/** The longest slide, in inches. A longer move jumps most of the way, then slides the rest. */
const TRAVEL = 18;
const MAX_INCHES = 9999 * 12;
/** Room above and below the blade for its shadow and for the offcut to drop. */
const BLEED = 28;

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
	const [target, setTarget] = useState(0);
	/** True while the blade slides. The cut waits for it to stop. */
	const [sliding, setSliding] = useState(false);
	if (inches !== null) {
		const next = Math.min(Math.max(inches, 0), MAX_INCHES);
		if (next !== target) setTarget(next);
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

	const { width, mark } = dims;
	const ppi = width < 640 ? 80 : 96;
	const firstInch = Math.max(
		0,
		Math.floor(target) - TRAVEL - Math.ceil(mark / ppi) - 1,
	);
	const lastInch =
		Math.ceil(target) + TRAVEL + Math.ceil((width - mark) / ppi) + 1;

	const x = useMotionValue(0);
	const xOffcut = useTransform(x, (v) => v - mark);
	const shown = useRef(target);

	useLayoutEffect(() => {
		if (!width) return;
		const at = (p: number) => mark - (p - firstInch) * ppi;
		const start = Math.max(
			0,
			Math.min(Math.max(shown.current, target - TRAVEL), target + TRAVEL),
		);
		const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (still || start === target) {
			x.set(at(target));
			shown.current = target;
			setSliding(false);
			return;
		}
		x.set(at(start));
		setSliding(true);
		const controls = animate(x, at(target), {
			duration: Math.min(0.85, 0.32 + Math.abs(target - start) / 34),
			ease: [0.16, 1, 0.3, 1],
			onUpdate: (v) => {
				shown.current = firstInch + (mark - v) / ppi;
			},
			onComplete: () => setSliding(false),
		});
		return () => controls.stop();
	}, [target, width, mark, ppi, firstInch, x]);

	const blade = useMemo(
		() => <Blade first={firstInch} last={lastInch} ppi={ppi} />,
		[firstInch, lastInch, ppi],
	);
	const stripStyle = { width: (lastInch - firstInch) * ppi };
	const severed = cut && target > 0 && !sliding;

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
					<div
						className="absolute left-0 overflow-hidden"
						style={{ width: mark, top: -BLEED, bottom: -BLEED }}
					>
						<motion.div
							className="absolute left-0"
							style={{ ...stripStyle, x, top: BLEED, bottom: BLEED }}
						>
							{blade}
						</motion.div>
					</div>
					<div
						className="absolute right-0 overflow-hidden"
						style={{ left: mark, top: -BLEED, bottom: -BLEED }}
					>
						<div
							className={cn("oc-offcut absolute inset-0", severed && "is-cut")}
						>
							<motion.div
								className="absolute left-0"
								style={{ ...stripStyle, x: xOffcut, top: BLEED, bottom: BLEED }}
							>
								{blade}
							</motion.div>
						</div>
					</div>
					{target > 0 && !severed && (
						<div
							className="oc-line absolute inset-y-0"
							style={{ left: mark }}
						/>
					)}
					{severed ? (
						<div className="oc-kerf absolute" style={{ left: mark + 2 }} />
					) : (
						<svg
							className="absolute -top-5"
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

function Blade({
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
