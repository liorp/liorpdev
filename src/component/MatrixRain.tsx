import { useEffect } from "react";

export const MatrixRain = () => {
	useEffect(() => {
		const chars = "01";
		const fontSize = 14;
		const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
		let drops: number[] = [];
		const canvas = document.getElementById(
			"matrix-canvas",
		) as HTMLCanvasElement;
		if (!canvas) return;

		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		const resize = () => {
			canvas.width = window.innerWidth;
			canvas.height = window.innerHeight;
			drops = Array.from(
				{ length: Math.ceil(canvas.width / fontSize) },
				() => Math.random() * -100,
			);
		};

		const draw = () => {
			ctx.fillStyle = "rgba(10, 10, 10, 0.05)";
			ctx.fillRect(0, 0, canvas.width, canvas.height);

			ctx.fillStyle = "#00ff4120";
			ctx.font = `${fontSize}px JetBrains Mono`;

			for (let i = 0; i < drops.length; i++) {
				const char = chars[Math.floor(Math.random() * chars.length)];
				ctx.fillText(char, i * fontSize, drops[i] * fontSize);

				if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
					drops[i] = 0;
				}
				drops[i]++;
			}
		};

		let interval: number | undefined;
		const sync = () => {
			window.clearInterval(interval);
			if (motion.matches) {
				ctx.clearRect(0, 0, canvas.width, canvas.height);
				return;
			}
			if (!document.hidden) interval = window.setInterval(draw, 50);
		};
		resize();
		sync();
		window.addEventListener("resize", resize);
		motion.addEventListener("change", sync);
		document.addEventListener("visibilitychange", sync);
		return () => {
			window.clearInterval(interval);
			window.removeEventListener("resize", resize);
			motion.removeEventListener("change", sync);
			document.removeEventListener("visibilitychange", sync);
		};
	}, []);
	return (
		<div aria-hidden="true" className="matrix-bg">
			<canvas id="matrix-canvas" className="size-full" />
		</div>
	);
};
