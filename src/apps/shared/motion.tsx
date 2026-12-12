import {
	Children,
	type CSSProperties,
	cloneElement,
	type ElementType,
	isValidElement,
	type ReactElement,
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

type RevealProps = {
	children: ReactNode;
	className?: string;
	/** Extra delay after the element enters view, in ms. */
	delay?: number;
	/** Render as this element. Defaults to div. */
	as?: ElementType;
	/** How much of the element must be visible (0–1). */
	amount?: number;
};

/**
 * Fade + small rise once on scroll. Content stays visible with JS off: the pending
 * (hidden) state is only applied after mount.
 */
export function Reveal({
	children,
	className,
	delay = 0,
	as: Tag = "div",
	amount = 0.14,
}: RevealProps) {
	const ref = useRef<HTMLElement>(null);
	const reduced = usePrefersReducedMotion();

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		if (reduced) {
			el.setAttribute("data-in", "");
			return;
		}
		el.setAttribute("data-pending", "");
		const io = new IntersectionObserver(
			([entry]) => {
				if (!entry?.isIntersecting) return;
				el.removeAttribute("data-pending");
				el.setAttribute("data-in", "");
				io.disconnect();
			},
			{ threshold: amount, rootMargin: "0px 0px -6% 0px" },
		);
		io.observe(el);
		return () => io.disconnect();
	}, [reduced, amount]);

	return (
		<Tag
			ref={ref}
			className={cn("app-reveal", className)}
			style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
		>
			{children}
		</Tag>
	);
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

type CrossfadeProps = {
	/** Stable key for the active pane. Changing it crossfades. */
	activeKey: string;
	children: ReactNode;
	className?: string;
	/** Duration in ms. Kept in the 150–400 range. */
	duration?: number;
};

/**
 * Crossfade between panes. Each child needs `data-pane` equal to a key.
 * The pane matching `activeKey` gets `.is-active` and fades in.
 */
export function Crossfade({
	activeKey,
	children,
	className,
	duration = 280,
}: CrossfadeProps) {
	const reduced = usePrefersReducedMotion();
	return (
		<div
			className={cn("app-crossfade", className)}
			data-reduced={reduced || undefined}
			style={{ "--crossfade-ms": `${duration}ms` } as CSSProperties}
		>
			{Children.map(children, (child) => {
				if (!isValidElement(child)) return child;
				const pane = (child.props as { "data-pane"?: string })["data-pane"];
				const active = pane === activeKey;
				return cloneElement(child as ReactElement<{ className?: string }>, {
					className: cn(
						(child.props as { className?: string }).className,
						active && "is-active",
					),
					...(active ? {} : { "aria-hidden": true }),
				});
			})}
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
