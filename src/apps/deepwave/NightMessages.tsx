import { themed } from "../shared";
import { MessageWave } from "./MessageWave";
import { theme } from "./theme";

export function NightMessages() {
	return (
		<section
			id="night-messages"
			{...themed(
				theme,
				"border-t border-app-line bg-app-bg py-app-section text-app-text",
			)}
		>
			<div className="dw-messages mx-auto grid max-w-app items-center gap-8 px-app-gutter md:grid-cols-2 md:gap-14 lg:gap-16">
				<div className="max-w-md">
					<h2 className="text-balance font-app-display text-app-title font-medium">
						Hear your own words while you sleep
					</h2>
					<div className="mt-4 space-y-2.5 text-pretty text-app-body text-app-muted sm:space-y-3 sm:text-app-lead">
						<p>Record or pick a short message.</p>
						<p>
							DeepWave plays it quietly during deep sleep and REM. Times come
							from your sleep stages.
						</p>
						<p>It stops before you wake.</p>
					</div>
					<h3 className="mt-6 font-app-display text-app-lead font-medium text-app-text sm:mt-7">
						Why it works
					</h3>
					<div className="mt-2 space-y-2.5 text-pretty text-app-body text-app-muted sm:space-y-3">
						<p>
							Your brain replays the day while you sleep. In sleep-lab studies,
							a sound tied to something people learned, played again in deep
							sleep, made that memory stronger by morning.
						</p>
						<p>
							Use it for a phrase you are learning, a line you want to remember,
							or the goal you want on your mind tomorrow.
						</p>
					</div>
					<p className="mt-5 text-app-body text-app-text sm:mt-6">
						Overnight playback is part of Pro.
					</p>
					<p className="mt-2 text-app-small text-app-muted sm:mt-3">
						<a
							href="https://doi.org/10.1037/bul0000223"
							className="underline underline-offset-4 hover:text-app-text"
						>
							Hu et al., 2020
						</a>
						<span>
							: a review of sleep-lab studies on sounds replayed during sleep
						</span>
					</p>
				</div>
				<div className="grid min-w-0 grid-cols-1 items-end gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(6.25rem,9.5rem)] sm:gap-5">
					<MessageWave />
					<a
						href="/deepwave/05-messages.webp"
						className="mx-auto hidden w-[min(100%,11rem)] rounded-[12%/5.5%] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-app-accent sm:mx-0 sm:block sm:w-full"
					>
						<img
							src="/deepwave/05-messages.webp"
							width={552}
							height={1200}
							alt="Night messages scheduled for deep sleep and REM"
							loading="lazy"
							className="w-full rounded-[12%/5.5%] border border-app-line shadow-xl"
						/>
					</a>
				</div>
			</div>
		</section>
	);
}
