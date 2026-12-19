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
	// Start every digit at 0 so the server HTML matches the first client paint, then roll.
	// Reduced motion drops the transition in cashout.css, so the snap is instant.
	const [rolled, setRolled] = useState(false);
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
