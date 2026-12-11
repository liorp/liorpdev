import {
	type RefObject,
	useEffect,
	useState,
	useSyncExternalStore,
} from "react";

const reduceMotion = "(prefers-reduced-motion: reduce)";

/** True when the visitor has asked their device for less motion. */
export function usePrefersReducedMotion() {
	return useSyncExternalStore(
		(onChange) => {
			const query = window.matchMedia(reduceMotion);
			query.addEventListener("change", onChange);
			return () => query.removeEventListener("change", onChange);
		},
		() => window.matchMedia(reduceMotion).matches,
		() => false,
	);
}

/** True while at least `amount` of the element is on screen. */
export function useInView(ref: RefObject<Element | null>, amount: number) {
	const [inView, setInView] = useState(false);
	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		const observer = new IntersectionObserver(
			([entry]) => setInView(entry?.isIntersecting ?? false),
			{ threshold: amount },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, [ref, amount]);
	return inView;
}
