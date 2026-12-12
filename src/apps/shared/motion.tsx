import {
	type ReactNode,
	useEffect,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";
import { cn } from "@/lib/utils";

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

type HeroEnterProps = {
	children: ReactNode;
	className?: string;
};

/**
 * Staggered entrance for hero copy and CTA. Children marked with `.app-hero-item`
 * and `--i` stagger after mount. No pending class until JS runs.
 */
export function HeroEnter({ children, className }: HeroEnterProps) {
	const ref = useRef<HTMLDivElement>(null);
	const reduced = usePrefersReducedMotion();

	useEffect(() => {
		const el = ref.current;
		if (!el || reduced) return;
		el.setAttribute("data-pending", "");
		const frame = requestAnimationFrame(() => {
			el.removeAttribute("data-pending");
			el.setAttribute("data-in", "");
		});
		return () => cancelAnimationFrame(frame);
	}, [reduced]);

	return (
		<div ref={ref} className={cn("app-hero-enter", className)}>
			{children}
		</div>
	);
}

type EaseTextProps = {
	value: string;
	className?: string;
};

/**
 * Crossfade a text value when it changes (results, labels). Digits stay tabular.
 */
export function EaseText({ value, className }: EaseTextProps) {
	const reduced = usePrefersReducedMotion();
	const [shown, setShown] = useState(value);
	const [leaving, setLeaving] = useState<string | null>(null);

	useEffect(() => {
		if (value === shown) return;
		if (reduced) {
			setShown(value);
			setLeaving(null);
			return;
		}
		setLeaving(shown);
		setShown(value);
		const t = window.setTimeout(() => setLeaving(null), 280);
		return () => clearTimeout(t);
	}, [value, shown, reduced]);

	return (
		<span className={cn("app-ease-text", className)}>
			{leaving != null && (
				<span className="app-ease-text-leave" aria-hidden="true">
					{leaving}
				</span>
			)}
			<span className="app-ease-text-enter" key={shown}>
				{shown}
			</span>
		</span>
	);
}
