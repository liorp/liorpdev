import { cn } from "@/lib/utils";
import type { AppData } from "./data";

type Props = {
	app: AppData;
	className?: string;
};

/**
 * App name above the hero headline: icon + "<shortName> for iPhone".
 * Visible at every width (size-8 / text-app-label on phones).
 */
export function AppBar({ app, className }: Props) {
	return (
		<p
			className={cn(
				"flex items-center gap-2.5 font-semibold text-app-label sm:gap-3 sm:text-app-body",
				className,
			)}
		>
			{app.icon && (
				<img
					src={app.icon}
					width={40}
					height={40}
					alt=""
					className="size-8 rounded-[22%] sm:size-10"
				/>
			)}
			<span>{app.shortName} for iPhone</span>
		</p>
	);
}
