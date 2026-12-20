import { PhoneFrame, PlanComparison, Section } from "../shared";
import { app, glass } from "./theme";

const features = [
	{ label: "Write, import and export scripts", free: true },
	{ label: "Text size, margins and scroll speed", free: true },
	{ label: "Reading line and countdown", free: true },
	{ label: "Mirror mode for teleprompter glass", free: true },
	{ label: "Bluetooth keyboard and page turner controls", free: true },
	{
		label: "Voice follow",
		detail: "The script scrolls as you speak and waits when you pause.",
		free: false,
	},
	{
		label: "Front camera recording",
		detail: "Videos save to Photos without a watermark.",
		free: false,
	},
	{
		label: "Script tools",
		detail: "Shorten a script or split it into lines.",
		free: false,
	},
	{ label: "Ad removal", free: false },
];

export function Features() {
	return (
		<Section id="features" theme={glass} title="Free and Pro">
			<div className="grid items-start gap-app-stack lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
				<div>
					<PlanComparison rows={features} theme={glass} />
					<div className="mt-6 max-w-app-text space-y-3 text-app-small text-app-muted">
						<p>
							Voice follow needs speech recognition in your language on your
							iPhone. Script tools require Apple Intelligence.
						</p>
						<p>
							When available, watch an ad to try Voice follow or a script tool
							once.
						</p>
					</div>
				</div>
				<PhoneFrame
					shot={app.screenshots[1]}
					alt="Cuecard with Voice follow selected and a script ready to read."
					theme={glass}
					className="mx-auto lg:mr-0"
				/>
			</div>
		</Section>
	);
}
