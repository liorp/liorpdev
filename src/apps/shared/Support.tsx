import type { ReactNode } from "react";
import { type AppData, supportEmail } from "./data";
import { RichText } from "./RichText";
import { Section } from "./Section";
import type { Theme } from "./theme";

type Props = {
	app: AppData;
	theme: Theme;
	title?: ReactNode;
	intro?: ReactNode;
	className?: string;
};

/**
 * Section 6 of every page (id="support"). Apple reviews this URL as the app's support page, so
 * everything is on the page at rest: no accordions, no tabs, and the email is always visible.
 * Content comes from the app's own support text through data.gen.ts.
 */
export function Support({
	app,
	theme,
	title = "Support",
	intro,
	className,
}: Props) {
	const mentionsEmail = JSON.stringify(app.support).includes(supportEmail);
	return (
		<Section
			id="support"
			theme={theme}
			title={title}
			intro={intro}
			className={className}
		>
			<div className="grid gap-app-stack md:grid-cols-2">
				{app.support.map((section) => (
					<div key={section.title}>
						<h3 className="mb-3 font-app-display text-app-heading font-semibold">
							{section.title}
						</h3>
						<RichText blocks={section.blocks} className="text-app-muted" />
					</div>
				))}
				{!mentionsEmail && (
					<div>
						<h3 className="mb-3 font-app-display text-app-heading font-semibold">
							Contact
						</h3>
						<p className="text-app-body text-app-muted">
							Email{" "}
							<a className="underline" href={`mailto:${supportEmail}`}>
								{supportEmail}
							</a>{" "}
							with your iPhone model and the app version.
						</p>
					</div>
				)}
			</div>
		</Section>
	);
}
