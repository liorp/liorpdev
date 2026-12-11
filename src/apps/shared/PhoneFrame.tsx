import { cn } from "@/lib/utils";
import type { Screenshot } from "./data";
import { type Theme, themed } from "./theme";

type Props = {
	/** A real screenshot from app.screenshots. */
	shot: Screenshot;
	/** Say what the screen shows. */
	alt: string;
	theme: Theme;
	/** Set on the hero image only: loads it eagerly and at high priority. */
	priority?: boolean;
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
	bezel = "#0c0c0e",
	className,
}: Props) {
	return (
		<div
			{...themed(
				theme,
				cn(
					"w-full max-w-[17.5rem] rounded-[15.5%/7.2%] border border-app-line p-[3.2%]",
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
				decoding="async"
				className="block h-auto w-full rounded-[13%/6%]"
			/>
		</div>
	);
}
