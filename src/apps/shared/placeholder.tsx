import "./app.css";
import {
	type AppData,
	apps,
	type Feature,
	FeatureGrid,
	Footer,
	mount,
	Page,
	PhoneFrame,
	PriceTable,
	plain,
	RichText,
	Section,
	type Slug,
	type Step,
	Steps,
	StoreButton,
	Support,
	TopBar,
} from ".";
import { darkTheme, type Theme, themed } from "./theme";

/**
 * PLACEHOLDER, NOT A DESIGN. It renders every shared component with one app's real data so
 * nothing 404s while the pages are built. Each app replaces it with its own page in
 * src/apps/<slug>/ (see docs/landings.md). src/apps/evade/ shows the same wiring written out by hand.
 */

/** A visible marker, plus noindex so a placeholder is never indexed if it gets deployed. */
export function PlaceholderNotice({
	app,
	theme,
}: {
	app: AppData;
	theme: Theme;
}) {
	return (
		<p
			role="note"
			{...themed(
				theme,
				"border-b border-dashed border-app-line bg-app-surface px-app-gutter py-2 text-center text-app-small text-app-muted",
			)}
		>
			<meta name="robots" content="noindex" />
			Placeholder page. It shows the shared parts with real data. The designed
			page for {app.shortName} replaces it.
		</p>
	);
}

/** Steps from the first three screenshots, with text from the first support list. */
function stepsFrom(app: AppData): Step[] {
	const lines = app.support
		.flatMap((section) => section.blocks)
		.flatMap((block) => (block.type === "list" ? block.items : []))
		.map(plain);
	return app.screenshots.slice(0, 3).map((shot, i) => ({
		title: shot.caption ?? `Screen ${i + 1}`,
		body: lines[i] ?? app.pitch,
		shot,
	}));
}

/** Features from the listing's bullet lists. A list under a "Pro" heading is marked Pro. */
function featuresFrom(app: AppData): Feature[] {
	return app.description
		.filter((section) => !/price|terms/i.test(section.title ?? ""))
		.flatMap((section) =>
			section.blocks.flatMap((block) =>
				block.type === "list"
					? block.items.map(
							(item): Feature => ({
								title: plain(item),
								tier: /\bpro\b/i.test(section.title ?? "") ? "pro" : "free",
							}),
						)
					: [],
			),
		)
		.slice(0, 9);
}

export function PlaceholderPage({ slug }: { slug: Slug }) {
	const app = apps[slug];
	const theme = darkTheme(app.accent);
	const [hero] = app.screenshots;
	return (
		<Page theme={theme}>
			<PlaceholderNotice app={app} theme={theme} />
			<TopBar app={app} theme={theme} />
			<main id="main">
				<Section theme={theme}>
					<div className="grid items-center gap-app-stack md:grid-cols-[3fr_2fr]">
						<div>
							<h1 className="text-balance font-app-display text-app-hero font-bold">
								{app.pitch}
							</h1>
							<p className="mt-6 text-app-lead text-app-muted">
								{app.subtitle}
							</p>
							<StoreButton app={app} theme={theme} className="mt-8" />
						</div>
						{hero && (
							<PhoneFrame
								shot={hero}
								alt={`${app.shortName} on an iPhone`}
								theme={theme}
								priority
								className="mx-auto"
							/>
						)}
					</div>
				</Section>
				<Section id="how" theme={theme} title="How it works">
					<Steps steps={stepsFrom(app)} theme={theme} />
				</Section>
				<Section id="features" theme={theme} title="Features">
					<FeatureGrid features={featuresFrom(app)} theme={theme} />
					<details className="mt-app-stack max-w-app-text text-app-muted">
						<summary className="cursor-pointer text-app-small">
							Full store description (placeholder only)
						</summary>
						{app.description.map((section) => (
							<div key={section.title} className="mt-6">
								{section.title && (
									<h3 className="mb-2 font-semibold text-app-text">
										{section.title}
									</h3>
								)}
								<RichText blocks={section.blocks} />
							</div>
						))}
					</details>
				</Section>
				<PriceTable app={app} theme={theme} />
				<Support app={app} theme={theme} />
			</main>
			<Footer app={app} theme={theme} />
		</Page>
	);
}

export function mountPlaceholder(slug: Slug) {
	mount(<PlaceholderPage slug={slug} />);
}
