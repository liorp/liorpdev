import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

const reduceQuery = "(prefers-reduced-motion: reduce)";

/** True when the visitor asked for less motion. Follows the setting live. */
export function usePrefersReducedMotion() {
	return useSyncExternalStore(
		(onChange) => {
			const query = window.matchMedia(reduceQuery);
			query.addEventListener("change", onChange);
			return () => query.removeEventListener("change", onChange);
		},
		() => window.matchMedia(reduceQuery).matches,
		() => false,
	);
}

/** React 19 callback ref. Keep grid, flex and direct-child selectors intact. */
export function reveal(el: HTMLElement | null) {
	if (
		!el ||
		!window.IntersectionObserver ||
		window.matchMedia(reduceQuery).matches
	)
		return;
	const observer = new IntersectionObserver(([entry]) => {
		if (!entry?.isIntersecting) return;
		observer.disconnect();
		el.classList.replace("app-pending", "app-in");
	});
	el.classList.add("app-pending");
	observer.observe(el);
	return () => observer.disconnect();
}

type EaseTextProps = {
	value: string;
	/** Continuous readouts already roll. Fade only when the unit changes. */
	unit?: string;
};

/**
 * Crossfade a text value when it changes (results, labels). Digits stay tabular.
 */
export function EaseText({ value, unit }: EaseTextProps) {
	const reduced = usePrefersReducedMotion();
	const previous = useRef({ value, unit });
	const [leaving, setLeaving] = useState<string | null>(null);

	useLayoutEffect(() => {
		const old = previous.current;
		previous.current = { value, unit };
		if (reduced || old.value === value || (unit && old.unit === unit)) {
			setLeaving(null);
			return;
		}
		setLeaving(old.value);
		const timer = window.setTimeout(() => setLeaving(null), 280);
		return () => clearTimeout(timer);
	}, [value, unit, reduced]);

	return (
		<span className="app-ease-text">
			{leaving != null && (
				<span className="app-ease-text-leave" aria-hidden="true">
					{leaving}
				</span>
			)}
			<span>{value}</span>
		</span>
	);
}
