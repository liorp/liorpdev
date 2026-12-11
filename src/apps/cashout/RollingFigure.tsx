import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

type Props = {
	/** The text to show, such as "$46.66". Digits roll. Other characters are set as they are. */
	value: string;
	className?: string;
};

/**
 * A figure whose digits roll into place like a register when it changes, and once on load.
 * It moves with transform only and stays still under prefers-reduced-motion (see cashout.css).
 * It is hidden from screen readers: put the same value in text next to it.
 */
export function RollingFigure({ value, className }: Props) {
	// Start every digit at 0 and roll to the value after the first paint. With reduced motion
	// the digits start in place.
	const [rolled, setRolled] = useState(
		() => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
	);
	useEffect(() => {
		const frame = requestAnimationFrame(() => setRolled(true));
		return () => cancelAnimationFrame(frame);
	}, []);

	const chars = [...value];
	return (
		<span aria-hidden="true" className={cn("tl-roll", className)}>
			{chars.map((ch, i) => {
				// Keyed from the right, so the cents keep their columns when a digit is added on the left.
				const key = chars.length - i;
				if (!digits.includes(ch)) return <span key={key}>{ch}</span>;
				return (
					<span key={key} className="tl-roll-col">
						<span
							className="tl-roll-strip"
							style={{
								transform: `translateY(-${rolled ? Number(ch) * 10 : 0}%)`,
								transitionDelay: `${i * 35}ms`,
							}}
						>
							{digits.map((digit) => (
								<span key={digit}>{digit}</span>
							))}
						</span>
					</span>
				);
			})}
		</span>
	);
}
