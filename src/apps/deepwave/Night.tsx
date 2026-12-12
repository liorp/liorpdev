import { type CSSProperties, useEffect, useRef, useState } from "react";
import { AppBar, HeroEnter, StoreButton } from "../shared";
import { paintNight } from "./drawNight";
import {
	age,
	clock,
	score,
	stageAt,
	stageMinutes,
	totalMinutes,
} from "./nightData";
import { app, theme } from "./theme";

const ageNumber = age.ready ? Number(age.label) : Number.NaN;
const ageText = (fill: number) =>
	Number.isNaN(ageNumber) || !age.ready
		? age.ready
			? age.label
			: ""
		: String(Math.round(20 + (ageNumber - 20) * (1 - (1 - fill) ** 3)));

export function Night() {
	const root = useRef<HTMLDivElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const progress = useRef(0);
	const cursor = useRef<number | null>(null);
	const [readout, setReadout] = useState({
		minute: 0,
		deep: 0,
		score: 0,
		ageFill: 0,
	});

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
		let width = 0;
		let height = 0;
		const paint = () => {
			const p = media.matches ? 1 : progress.current;
			const minute = cursor.current ?? Math.min(1, p / 0.76) * totalMinutes;
			const x = (m: number) => 60 + (m / totalMinutes) * (width - 80);
			const y = (stage: ReturnType<typeof stageAt>) => {
				const rows = ["Awake", "REM", "Core", "Deep"] as const;
				return 38 + rows.indexOf(stage) * ((height - 94) / 3);
			};
			paintNight({
				ctx,
				width,
				height,
				minute,
				progress: p,
				scrubbing: cursor.current != null,
				reducedMotion: media.matches,
			});
			ctx.strokeStyle = "#C9D7FF88";
			ctx.lineWidth = 1;
			ctx.beginPath();
			ctx.moveTo(x(minute), 16);
			ctx.lineTo(x(minute), height - 24);
			ctx.stroke();
			if (!media.matches && p < 0.76 && cursor.current == null) {
				const headY = y(stageAt(minute));
				const highlight = ctx.createRadialGradient(
					x(minute),
					headY,
					0,
					x(minute),
					headY,
					40,
				);
				highlight.addColorStop(0, "#D3E3FF99");
				highlight.addColorStop(0.3, "#9CB5FF38");
				highlight.addColorStop(1, "#9CB5FF00");
				ctx.fillStyle = highlight;
				ctx.fillRect(x(minute) - 40, headY - 40, 80, 80);
			}
			ctx.fillStyle = "#F2F5F9";
			ctx.beginPath();
			ctx.arc(x(minute), y(stageAt(minute)), 4, 0, Math.PI * 2);
			ctx.fill();
			const filledScore = score * Math.min(1, Math.max(0, (p - 0.76) / 0.2));
			setReadout({
				minute: Math.round(minute),
				deep: Math.round(stageMinutes("Deep", minute)),
				score: Math.round(filledScore),
				// Sleep age eases in and counts up from 20 while the score finishes.
				ageFill: Math.min(1, Math.max(0, (p - 0.84) / 0.16)),
			});
		};
		const tick = (now: number) => {
			if (last)
				progress.current = Math.min(1, progress.current + (now - last) / 3000);
			last = now;
			paint();
			if (progress.current < 1) frame = requestAnimationFrame(tick);
		};
		const update = () => {
			cancelAnimationFrame(frame);
			last = 0;
			paint();
			if (visible && !document.hidden && !media.matches && progress.current < 1)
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
		media.addEventListener("change", update);
		host.addEventListener("night-scrub", paint);
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			resize.disconnect();
			document.removeEventListener("visibilitychange", update);
			media.removeEventListener("change", update);
			host.removeEventListener("night-scrub", paint);
		};
	}, []);
	const scrub = (minute: number) => {
		cursor.current = Math.max(0, Math.min(totalMinutes, minute));
		root.current?.dispatchEvent(new Event("night-scrub"));
	};
	const label = `Illustrative night, ${clock(0)} to ${clock(totalMinutes)}. ${stageMinutes("Deep")} minutes deep sleep. Repeated for 14 nights: sleep score ${score}, sleep age ${age.ready ? age.label : "unavailable"}. Message windows scheduled from past nights. Use arrow keys to explore.`;
	return (
		<section className="dw-night-hero">
			<div className="dw-head mx-auto max-w-app px-app-gutter">
				<HeroEnter className="dw-headline min-w-0">
					<div className="app-hero-item" style={{ "--i": 0 } as CSSProperties}>
						<AppBar app={app} className="mb-3 text-[#E3E9FF] sm:mb-5" />
					</div>
					<h1 className="app-hero-item" style={{ "--i": 1 } as CSSProperties}>
						{app.intent.slice(0, app.intent.lastIndexOf(" "))}{" "}
						<span>{app.intent.split(" ").at(-1)}</span>
					</h1>
				</HeroEnter>
				<HeroEnter className="dw-lead">
					<p className="app-hero-item" style={{ "--i": 2 } as CSSProperties}>
						{app.answer}
					</p>
					<div className="app-hero-item" style={{ "--i": 3 } as CSSProperties}>
						<StoreButton app={app} theme={theme} />
					</div>
				</HeroEnter>
			</div>
			<div
				ref={root}
				className="dw-observatory mx-auto max-w-app px-app-gutter"
			>
				<div className="dw-night-stats">
					<div>
						<strong>
							{readout.deep}
							<small> min</small>
						</strong>
						<span>Deep sleep</span>
					</div>
					<div>
						<strong>{readout.score}</strong>
						<span>14-night score</span>
					</div>
					<div
						style={{
							opacity: readout.ageFill,
							transform: `translateY(${(1 - readout.ageFill) * 10}px)`,
						}}
					>
						<strong>{age.ready ? ageText(readout.ageFill) : ""}</strong>
						<span>Sleep age</span>
					</div>
				</div>
				<div
					className="dw-scrubber"
					role="slider"
					tabIndex={0}
					aria-label={label}
					aria-valuemin={0}
					aria-valuemax={totalMinutes}
					aria-valuenow={readout.minute}
					aria-valuetext={`${clock(readout.minute)}, ${stageAt(readout.minute)}, ${readout.deep} minutes deep sleep`}
					onKeyDown={(e) => {
						if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
							e.preventDefault();
							scrub(
								e.key === "Home"
									? 0
									: e.key === "End"
										? totalMinutes
										: readout.minute + (e.key === "ArrowLeft" ? -5 : 5),
							);
						}
					}}
					onPointerDown={(e) => {
						if (e.pointerType !== "mouse")
							e.currentTarget.setPointerCapture(e.pointerId);
						const r = e.currentTarget.getBoundingClientRect();
						scrub(((e.clientX - r.left - 60) / (r.width - 80)) * totalMinutes);
					}}
					onPointerMove={(e) => {
						if (e.pointerType === "mouse" || e.buttons) {
							const r = e.currentTarget.getBoundingClientRect();
							scrub(
								((e.clientX - r.left - 60) / (r.width - 80)) * totalMinutes,
							);
						}
					}}
				>
					<canvas
						ref={canvas}
						aria-hidden="true"
						tabIndex={-1}
						data-visible-copy="Awake REM Core Deep Your words Your words"
					/>
				</div>
				<div className="dw-time">
					<span>{clock(0)}</span>
					<output>
						{clock(readout.minute)} · {stageAt(readout.minute)}
					</output>
					<span>{clock(totalMinutes)}</span>
				</div>
				<p className="mt-6 text-center text-app-small text-[#aebbd0]">
					Drag to explore a sample night.
				</p>
			</div>
		</section>
	);
}
