import { night, type Stage, totalMinutes } from "./nightData";

export const stages: Stage[] = ["Awake", "REM", "Core", "Deep"];
export const stageInk = ["#B6AACA", "#B9A0EE", "#759BE3", "#D3E3FF"];

/** Cue markers: deep sleep early, REM later. Matches Night.tsx and core messages windows. */
export const messageCues = [
	{ minute: 65, stage: "Deep" as Stage },
	{ minute: 260, stage: "REM" as Stage },
] as const;

export type NightPaint = {
	ctx: CanvasRenderingContext2D;
	width: number;
	height: number;
	/** Minutes of the night revealed, 0 to totalMinutes. */
	minute: number;
	/** Progress 0..1 for score fill and cue pulse. */
	progress: number;
	/** Scrubbing freezes the cue pulse. */
	scrubbing: boolean;
	reducedMotion: boolean;
	/** Label drawn inside each cue chip. */
	cueLabel?: string;
};

/** Draw the illustrative hypnogram used by the hero and the Night messages section. */
export function paintNight({
	ctx,
	width,
	height,
	minute,
	progress,
	scrubbing,
	reducedMotion,
	cueLabel = "Your words",
}: NightPaint) {
	const x = (m: number) => 60 + (m / totalMinutes) * (width - 80);
	const y = (stage: Stage) => 38 + stages.indexOf(stage) * ((height - 94) / 3);
	ctx.clearRect(0, 0, width, height);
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
		ctx.fillStyle = stageInk[i];
		ctx.fillText(stage, 0, y(stage) + 4);
	});
	const fill = ctx.createLinearGradient(0, y("Awake"), 0, height - 24);
	fill.addColorStop(0, "#9B7DEB03");
	fill.addColorStop(0.45, "#7B8EEF15");
	fill.addColorStop(0.8, "#628CFF45");
	fill.addColorStop(1, "#7DA6FF90");
	night.forEach((s, i) => {
		if (s.start >= minute) return;
		ctx.strokeStyle = stageInk[stages.indexOf(s.stage)];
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
	for (const { minute: m, stage } of messageCues) {
		if (minute < m) continue;
		const cx = Math.min(width - 96, Math.max(63, x(m) - 20));
		ctx.globalAlpha = Math.min(1, (minute - m) / 12);
		const elapsed = Math.min(1, progress / 0.76) * totalMinutes - m;
		const pulse =
			!reducedMotion && !scrubbing && elapsed > 0 && elapsed < 36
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
		ctx.fillText(cueLabel, cx + 15, y(stage) - 16);
		ctx.globalAlpha = 1;
		ctx.shadowBlur = 0;
	}
}
