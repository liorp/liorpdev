import { useEffect, useRef } from "react";
import { paintNight } from "./drawNight";
import { clock, totalMinutes } from "./nightData";

/** Compact hypnogram with message cues in deep sleep and REM. */
export function MessageWave() {
	const root = useRef<HTMLDivElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const host = root.current;
		const el = canvas.current;
		if (!host || !el) return;
		const ctx = el.getContext("2d");
		if (!ctx) return;
		const media = matchMedia("(prefers-reduced-motion: reduce)");
		let visible = false;
		let frame = 0;
		let last = 0;
		let progress = media.matches ? 1 : 0;
		let width = 0;
		let height = 0;
		let holdUntil = 0;
		const paint = () => {
			const p = media.matches ? 1 : progress;
			const minute = Math.min(1, p / 0.72) * totalMinutes;
			paintNight({
				ctx,
				width,
				height,
				minute,
				progress: p,
				scrubbing: false,
				reducedMotion: media.matches,
			});
		};
		const tick = (now: number) => {
			if (media.matches) {
				paint();
				return;
			}
			if (progress >= 1) {
				if (!holdUntil) holdUntil = now + 2200;
				if (now >= holdUntil) {
					progress = 0.52;
					holdUntil = 0;
					last = now;
				}
				paint();
				if (visible && !document.hidden) frame = requestAnimationFrame(tick);
				return;
			}
			if (last) progress = Math.min(1, progress + (now - last) / 2800);
			last = now;
			paint();
			if (visible && !document.hidden) frame = requestAnimationFrame(tick);
		};
		const update = () => {
			cancelAnimationFrame(frame);
			last = 0;
			paint();
			if (visible && !document.hidden && !media.matches)
				frame = requestAnimationFrame(tick);
		};
		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			update();
		});
		observer.observe(host);
		const resize = new ResizeObserver(() => {
			const rect = el.getBoundingClientRect();
			width = rect.width;
			height = rect.height;
			el.width = width * devicePixelRatio;
			el.height = height * devicePixelRatio;
			ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
			paint();
		});
		resize.observe(el);
		document.addEventListener("visibilitychange", update);
		media.addEventListener("change", () => {
			if (media.matches) progress = 1;
			update();
		});
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			resize.disconnect();
			document.removeEventListener("visibilitychange", update);
		};
	}, []);

	return (
		<figure ref={root} className="dw-message-wave">
			<canvas
				ref={canvas}
				aria-hidden="true"
				tabIndex={-1}
				data-visible-copy="Awake REM Core Deep Your words Your words"
			/>
			<figcaption className="dw-message-wave-caption">
				<span>{clock(0)}</span>
				<span>Cues in deep sleep and REM</span>
				<span>{clock(totalMinutes)}</span>
			</figcaption>
		</figure>
	);
}
