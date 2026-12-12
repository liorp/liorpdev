import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { trackFaqOpen } from "./analytics";
import type { AppData, Block, Inline, PriceRow } from "./data";
import { RichText } from "./RichText";
import { Section } from "./Section";
import type { Theme } from "./theme";
import { usePriceRows } from "./usePriceRows";

type Props = {
	app: AppData;
	theme: Theme;
	title?: ReactNode;
	intro?: ReactNode;
	className?: string;
};

// Some support answers quote the yearly price in the middle of a sentence.
function answer(blocks: Block[], yearly?: PriceRow): Block[] {
	if (!yearly?.sale) return blocks;
	const regular = `${yearly.sale.regular} a year`;
	const update = (runs: Inline[]) =>
		runs.map((run) => ({
			...run,
			text: run.text.replaceAll(regular, yearly.price),
		}));
	return blocks.map((block) =>
		block.type === "p"
			? { ...block, content: update(block.content) }
			: { ...block, items: block.items.map(update) },
	);
}

const heading = "font-app-display text-app-heading font-semibold";

/**
 * Section 6 of every page (id="support"). Apple reviews this URL as the app's support page, so
 * the contact email is always on the page, outside the accordion. The rest of the app's support
 * text is a list of questions (app.faq, built by site_build.py from faq.json) on native
 * <details>, so it works with the keyboard, a screen reader, in-page search and no JavaScript.
 * The first question starts open. Opening one leaves the others as they are.
 */
export function Support({
	app,
	theme,
	title = "Support",
	intro,
	className,
}: Props) {
	const yearly = usePriceRows(app).find((row) => row.id === "yearly");
	const contact = app.support.filter((section) =>
		JSON.stringify(section).includes(app.supportEmail),
	);
	return (
		<Section
			id="support"
			theme={theme}
			title={title}
			intro={intro}
			className={className}
		>
			<div className="grid gap-app-stack lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-16">
				<div className="app-support-contact max-w-app-text [overflow-wrap:anywhere]">
					{contact.map((section) => (
						<div key={section.title}>
							<h3 className={cn("mb-3", heading)}>{section.title}</h3>
							<RichText blocks={section.blocks} className="text-app-muted" />
						</div>
					))}
					{contact.length === 0 && (
						<div>
							<h3 className={cn("mb-3", heading)}>Contact</h3>
							<p className="text-app-body text-app-muted">
								Email{" "}
								<a
									className="rounded-app-sm underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-text"
									href={`mailto:${app.supportEmail}`}
								>
									{app.supportEmail}
								</a>{" "}
								with your iPhone model and the app version.
							</p>
						</div>
					)}
				</div>
				<div className="app-faq border-t border-app-line">
					{app.faq.map((item, i) => (
						<details
							key={item.q}
							open={i === 0}
							className="group border-b border-app-line"
							onToggle={(e) => {
								if ((e.target as HTMLDetailsElement).open)
									trackFaqOpen(app.slug, item.q);
							}}
						>
							<summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
								<h3 className={cn("text-pretty", heading)}>{item.q}</h3>
								{/* Plus when closed, minus when open. */}
								<span
									aria-hidden="true"
									className="app-faq-marker relative size-8 shrink-0 rounded-app-button border border-app-line"
								>
									<span className="absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 bg-current" />
									<span className="absolute inset-y-2 left-1/2 w-0.5 -translate-x-1/2 bg-current group-open:scale-y-0 motion-safe:transition-transform motion-safe:duration-200" />
								</span>
							</summary>
							<RichText
								blocks={answer(item.a, yearly)}
								className="max-w-app-text pb-6 text-app-muted motion-safe:group-open:animate-app-faq"
							/>
						</details>
					))}
				</div>
			</div>
		</Section>
	);
}
