import { useEffect, useRef, useState } from "react";
import { AppBar, StoreButton } from "../shared";
import {
	age,
	clock,
	night,
	type Stage,
	score,
	stageAt,
	stageMinutes,
	totalMinutes,
} from "./nightData";
import { app, theme } from "./theme";

const stages: Stage[] = ["Awake", "REM", "Core", "Deep"];
const ink = ["#B6AACA", "#B9A0EE", "#759BE3", "#D3E3FF"];

export function Night() {
	const root = useRef<HTMLDivElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const progress = useRef(0);
	const cursor = useRef<number | null>(null);
	const [readout, setReadout] = useState({
		minute: 0,
		deep: 0,
		score: 0,
		finished: false,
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
			const y = (stage: Stage) =>
				38 + stages.indexOf(stage) * ((height - 94) / 3);
			ctx.clearRect(0, 0, width, height);
			// Sparse fixed stars keep the sky still while the night moves.
			for (let i = 0; i < 42; i++) {
				ctx.fillStyle = `rgba(185,203,255,${0.035 + (i % 4) * 0.015})`;
				ctx.fillRect((i * 137.3) % width, (i * 73.7) % height, 1, 1);
			}
			stages.forEach((stage, i) => {
				ctx.strokeStyle = i === 3 ? "#374B7E" : "#263145";
				ctx.lineWidth = 1;
				ctx.beginPath();
				ctx.moveTo(60, y(stage));
				ctx.lineTo(width - 20, y(stage));
				ctx.stroke();
				ctx.font = "12px Figtree Variable, sans-serif";
				ctx.fillStyle = ink[i];
				ctx.fillText(stage, 0, y(stage) + 4);
			});
			const fill = ctx.createLinearGradient(0, y("Awake"), 0, height - 24);
			fill.addColorStop(0, "#9B7DEB03");
			fill.addColorStop(0.45, "#7B8EEF15");
			fill.addColorStop(0.8, "#628CFF45");
			fill.addColorStop(1, "#7DA6FF90");
			night.forEach((s, i) => {
				if (s.start >= minute) return;
				ctx.strokeStyle = ink[stages.indexOf(s.stage)];
				ctx.lineWidth = s.stage === "Deep" ? 6 : 3;
				ctx.lineJoin = "round";
				ctx.lineCap = "round";
				ctx.shadowColor = ctx.strokeStyle;
				ctx.shadowBlur = s.stage === "Deep" ? 26 : 10;
				ctx.beginPath();
				const prev = night[i - 1];
				if (prev) {
					ctx.moveTo(x(s.start), y(prev.stage));
					ctx.bezierCurveTo(
						x(s.start) + 4,
						y(prev.stage),
						x(s.start) + 4,
						y(s.stage),
						x(s.start) + 8,
						y(s.stage),
					);
				} else ctx.moveTo(x(s.start), y(s.stage));
				ctx.lineTo(
					Math.max(x(s.start) + (prev ? 8 : 0), x(Math.min(s.end, minute))),
					y(s.stage),
				);
				ctx.stroke();
				ctx.shadowBlur = 0;
				ctx.lineTo(x(Math.min(s.end, minute)), height - 24);
				ctx.lineTo(x(s.start), height - 24);
				ctx.closePath();
				ctx.fillStyle = fill;
				ctx.fill();
			});
			ctx.shadowBlur = 0;
			// The chips depict scheduled windows from history, as core/src/messages.rs does.
			for (const [m, stage] of [
				[65, "Deep"],
				[260, "REM"],
			] as const) {
				if (minute < m) continue;
				const cx = Math.min(width - 96, Math.max(63, x(m) - 20));
				ctx.globalAlpha = Math.min(1, (minute - m) / 12);
				const elapsed = Math.min(1, p / 0.76) * totalMinutes - m;
				const pulse =
					!media.matches &&
					cursor.current == null &&
					elapsed > 0 &&
					elapsed < 36
						? Math.sin((elapsed / 36) * Math.PI)
						: 0;
				ctx.shadowColor = "#B8CEFF";
				ctx.shadowBlur = pulse * 24;
				ctx.fillStyle = `rgba(${34 + pulse * 36},${46 + pulse * 42},${76 + pulse * 60},1)`;
				ctx.beginPath();
				ctx.roundRect(
					cx - pulse * 3,
					y(stage) - 32 - pulse * 2,
					92 + pulse * 6,
					24 + pulse * 4,
					12,
				);
				ctx.fill();
				ctx.fillStyle = "#E3E9FF";
				ctx.font = "12px Figtree Variable, sans-serif";
				ctx.fillText("Your words", cx + 15, y(stage) - 16);
				ctx.globalAlpha = 1;
				ctx.shadowBlur = 0;
			}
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
				finished: p >= 1,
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
				<div className="dw-headline min-w-0">
					<AppBar app={app} className="mb-3 text-[#E3E9FF] sm:mb-5" />
					<h1>
						{app.intent.slice(0, app.intent.lastIndexOf(" "))}{" "}
						<span>{app.intent.split(" ").at(-1)}</span>
					</h1>
				</div>
				<div className="dw-lead">
					<p>{app.answer}</p>
					<StoreButton app={app} theme={theme} />
				</div>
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
					<div style={{ opacity: readout.finished ? 1 : 0 }}>
						<strong>{age.ready ? age.label : ""}</strong>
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
				<p className="mt-6 text-center text-app-small text-app-muted">
					Drag to explore a sample night.
				</p>
			</div>
		</section>
	);
}
