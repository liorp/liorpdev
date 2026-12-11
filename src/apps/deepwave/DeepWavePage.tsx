import { Footer, Page, priceRows, RichText, Section, TopBar } from "../shared";
import { Hero } from "./Hero";
import { Night } from "./Night";
import { app, theme } from "./theme";

const features = [
	["Deep sleep", "Beside your usual.", "Free"],
	[
		"Sleep score",
		"Sleep rhythm.",
		"Free",
		"Phillips 2017",
		"10.1038/s41598-017-03171-4",
	],
	[
		"Sleep age",
		"Age from awake time.",
		"Pro",
		"Boulos 2019",
		"10.1016/S2213-2600(19)30057-8",
	],
	[
		"Night messages",
		"Words during deep sleep or REM.",
		"Pro",
		"Hu 2020",
		"10.1037/bul0000223",
	],
	["Sounds", "Noise with timer.", "Free"],
	["Experiments", "Randomized night comparisons.", "Pro"],
];

export function DeepWavePage() {
	return (
		<Page theme={theme}>
			<TopBar app={app} theme={theme} />
			<main id="main">
				<Night />
				<ol className="dw-steps mx-auto max-w-app px-app-gutter">
					<li>Wear watch</li>
					<li>Tag evening</li>
					<li>Compare nights</li>
				</ol>
				<Hero />
				<Section
					id="features"
					theme={theme}
					title="Features"
					className="bg-app-surface"
				>
					<dl className="dw-features">
						{features.map(([name, body, tier, source, doi]) => (
							<div key={name}>
								<dt>
									{name}
									<small>{tier}</small>
								</dt>
								<dd>
									{body}
									{source && <a href={`https://doi.org/${doi}`}>{source}</a>}
								</dd>
							</div>
						))}
					</dl>
					<p className="mt-8 text-app-small text-app-muted">
						On-device data. No account.
					</p>
				</Section>
				<Section id="price" theme={theme} title="Price">
					<dl className="dw-prices">
						{priceRows(app).map((row) => (
							<div
								key={row.id}
								style={
									row.hero ? { borderColor: theme.palette.accent } : undefined
								}
							>
								<dt
									className={
										row.hero ? "font-semibold text-app-text" : undefined
									}
								>
									{row.label}
								</dt>
								<dd>{row.price}</dd>
								{row.hero && (
									<dd className="text-app-small text-app-muted">{row.note}</dd>
								)}
							</div>
						))}
					</dl>
					<p className="mt-6 text-app-small text-app-muted">
						Subscriptions renew until cancelled.
					</p>
				</Section>
				<Section
					id="support"
					theme={theme}
					title="Support"
					className="bg-app-surface"
				>
					<div className="dw-contact">
						<a href={`mailto:${app.supportEmail}`}>{app.supportEmail}</a>
						<nav>
							<a href="/support/">Support</a>
							<a href="/privacy/#deepwave">Privacy</a>
							<a href="/terms/">Terms</a>
						</nav>
						<p>Wellness estimates. No diagnosis or treatment.</p>
					</div>
					<div className="dw-faq mt-10">
						<h3 className="sr-only">FAQ</h3>
						{app.faq.map((item) => (
							<details key={item.q}>
								<summary>
									{item.q}
									<span aria-hidden="true">+</span>
								</summary>
								<RichText blocks={item.a} className="pb-6 text-app-muted" />
							</details>
						))}
					</div>
				</Section>
			</main>
			<Footer app={app} theme={theme} />
		</Page>
	);
}
