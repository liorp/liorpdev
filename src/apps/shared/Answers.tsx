import { cn } from "@/lib/utils";
import type { AppData } from "./data";
import { type Theme, themed } from "./theme";

type Props = { app: AppData; theme: Theme; className?: string };

/**
 * Search questions with short direct answers. First sentence answers the H2.
 * Open headings (not an accordion) so answer engines can quote them.
 */
export function Answers({ app, theme, className }: Props) {
	if (!app.questions.length) return null;
	return (
		<section
			id="answers"
			{...themed(
				theme,
				cn("bg-app-bg py-app-section text-app-text", className),
			)}
		>
			<div className="mx-auto max-w-app px-app-gutter">
				<div className="max-w-[65ch] divide-y divide-app-line">
					{app.questions.map(({ q, a }) => (
						<article key={q} className="py-8 first:pt-0 last:pb-0">
							<h2 className="text-balance font-app-display text-app-heading font-bold">
								{q}
							</h2>
							<p className="mt-3 text-pretty text-app-body text-app-muted">
								{a}
							</p>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}
