import { cn } from "@/lib/utils";
import type { AppData, Screenshot } from "./data";
import { type Theme, themed } from "./theme";

/**
 * The hero phone's image: the first store screenshot as a 640 px WebP that site_build.py
 * writes to public/<slug>/hero.webp. Same screen as s1.jpg, sharper and lighter.
 */
export function heroShot(app: AppData): Screenshot {
	const [first] = app.screenshots;
	return {
		...first,
		src: `/${app.slug}/hero.webp`,
		width: 640,
		height: Math.round((640 * first.height) / first.width),
	};
}

type Props = {
	/** A real screenshot from app.screenshots, or heroShot(app). */
	shot: Screenshot;
	/** Say what the screen shows. */
	alt: string;
	theme: Theme;
	/** Set on the hero image only: loads it eagerly and at high priority. */
	priority?: boolean;
	/** Draw the Dynamic Island over the status bar. Use it on the hero phone. */
	island?: boolean;
	/** Bezel colour. Default near-black. */
	bezel?: string;
	/** Set the width here (default max 17.5rem). Height follows the screenshot. */
	className?: string;
};

/**
 * A real screenshot in a plain iPhone-shaped frame. The image carries its pixel size, so it
 * reserves its space before it loads. For a detailed device drawing use Magic UI's
 * <Iphone src={shot.src} /> from @/components/magicui/iphone instead.
 */
export function PhoneFrame({
	shot,
	alt,
	theme,
	priority = false,
	island = false,
	bezel = "#0c0c0e",
	className,
}: Props) {
	return (
		<div
			{...themed(
				theme,
				cn(
					"relative w-full max-w-[17.5rem] rounded-[15.5%/7.2%] border border-app-line p-[3.2%]",
					className,
				),
			)}
			style={{ ...themed(theme).style, backgroundColor: bezel }}
		>
			<img
				src={shot.src}
				width={shot.width}
				height={shot.height}
				alt={alt}
				loading={priority ? "eager" : "lazy"}
				fetchPriority={priority ? "high" : "auto"}
				decoding={priority ? "sync" : "async"}
				className="block h-auto w-full rounded-[13%/6%]"
			/>
			{island && (
				// iPhone 16 Pro Max: 126 by 37 pt, 11 pt from the top of a 440 by 956 pt screen.
				<span
					aria-hidden="true"
					className="absolute top-[2.6%] left-1/2 h-[3.75%] w-[26.8%] -translate-x-1/2 rounded-full"
					style={{ backgroundColor: bezel }}
				/>
			)}
		</div>
	);
}
