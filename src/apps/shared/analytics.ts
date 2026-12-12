/** Site analytics for app landing pages. GA4 G-VLNH4PSFML, same property as the home page. */

declare global {
	interface Window {
		dataLayer: unknown[];
		gtag?: (...args: unknown[]) => void;
	}
}

export const GA_MEASUREMENT_ID = "G-VLNH4PSFML";

/** Apple App Analytics provider token. Empty until the owner generates a campaign link once. */
export const APPLE_PROVIDER_TOKEN = "";

const AI_SOURCE_KEY = "liorp_ai_source";

export type Placement =
	| "topbar"
	| "hero"
	| "price"
	| "footer"
	| "banner"
	| "support"
	| "tool";

type StoreKind = "app_store" | "play";

const AI_HOSTS: { source: string; hosts: string[] }[] = [
	{ source: "chatgpt", hosts: ["chatgpt.com", "chat.openai.com"] },
	{ source: "claude", hosts: ["claude.ai"] },
	{ source: "gemini", hosts: ["gemini.google.com", "bard.google.com"] },
	{ source: "perplexity", hosts: ["perplexity.ai", "www.perplexity.ai"] },
	{ source: "copilot", hosts: ["copilot.microsoft.com"] },
	{ source: "meta_ai", hosts: ["meta.ai", "www.meta.ai"] },
];

const UTM_AI: Record<string, string> = {
	"chatgpt.com": "chatgpt",
	chatgpt: "chatgpt",
	claude: "claude",
	gemini: "gemini",
	perplexity: "perplexity",
	copilot: "copilot",
	meta_ai: "meta_ai",
};

function hostOf(url: string): string {
	try {
		return new URL(url).hostname.toLowerCase();
	} catch {
		return "";
	}
}

function matchAiReferrer(referrer: string): string | null {
	const host = hostOf(referrer);
	for (const row of AI_HOSTS) {
		if (row.hosts.some((h) => host === h || host.endsWith(`.${h}`)))
			return row.source;
	}
	if (
		(host === "bing.com" || host === "www.bing.com") &&
		/\/chat/i.test(referrer)
	)
		return "copilot";
	return null;
}

/** Classify the visit once per session. google_ai_overview is not detectable. */
export function classifyAiSource(
	search = typeof location !== "undefined" ? location.search : "",
	referrer = typeof document !== "undefined" ? document.referrer : "",
): string {
	try {
		const cached = sessionStorage.getItem(AI_SOURCE_KEY);
		if (cached) return cached;
	} catch {
		/* private mode */
	}

	const params = new URLSearchParams(
		search.startsWith("?") ? search.slice(1) : search,
	);
	const utm = (params.get("utm_source") || "").toLowerCase().trim();
	let source = "direct";

	if (utm) {
		source =
			UTM_AI[utm] || utm.replace(/[^a-z0-9_]+/g, "_").slice(0, 40) || "direct";
	} else if (referrer) {
		const host = hostOf(referrer);
		source =
			matchAiReferrer(referrer) || host.replace(/^www\./, "") || "direct";
	}

	try {
		sessionStorage.setItem(AI_SOURCE_KEY, source);
	} catch {
		/* private mode */
	}
	return source;
}

export function aiSource(): string {
	try {
		return sessionStorage.getItem(AI_SOURCE_KEY) || classifyAiSource();
	} catch {
		return classifyAiSource();
	}
}

function gtag(...args: unknown[]) {
	window.dataLayer = window.dataLayer || [];
	if (typeof window.gtag === "function") window.gtag(...args);
	else window.dataLayer.push(args);
}

let started = false;

/** Load GA4 after first paint. IP anonymized, no ads/personalization signals. */
export function initAnalytics(app: string) {
	if (started || typeof window === "undefined") return;
	started = true;

	const source = classifyAiSource();

	const boot = () => {
		const s = document.createElement("script");
		s.async = true;
		s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
		document.head.appendChild(s);

		window.dataLayer = window.dataLayer || [];
		window.gtag = function gtagFn(...args: unknown[]) {
			window.dataLayer.push(args);
		};
		window.gtag("js", new Date());
		window.gtag("config", GA_MEASUREMENT_ID, {
			anonymize_ip: true,
			allow_google_signals: false,
			allow_ad_personalization_signals: false,
			send_page_view: false,
		});
		window.gtag("event", "page_view", {
			app,
			ai_source: source,
			page_title: document.title,
			page_location: location.href,
			page_path: location.pathname,
		});
	};

	const afterPaint = () => {
		if ("requestIdleCallback" in window) {
			(
				window as Window & {
					requestIdleCallback: (
						cb: () => void,
						opts?: { timeout: number },
					) => void;
				}
			).requestIdleCallback(boot, { timeout: 2500 });
		} else setTimeout(boot, 1);
	};

	if (document.readyState === "complete")
		requestAnimationFrame(() => requestAnimationFrame(afterPaint));
	else
		window.addEventListener("load", () => requestAnimationFrame(afterPaint), {
			once: true,
		});
}

export function track(
	name: string,
	params: Record<string, string | number | boolean | undefined> = {},
) {
	const payload: Record<string, string | number | boolean> = {
		ai_source: aiSource(),
	};
	for (const [k, v] of Object.entries(params))
		if (v !== undefined) payload[k] = v;
	gtag("event", name, payload);
}

export function trackStoreClick(
	app: string,
	placement: Placement,
	store: StoreKind = "app_store",
) {
	track("store_click", { app, placement, store, ai_source: aiSource() });
}

export function trackToolUse(app: string, tool: string) {
	track("tool_use", { app, tool });
}

export function trackFaqOpen(app: string, question: string) {
	track("faq_open", { app, question: question.slice(0, 100) });
}

export function trackThemeToggle() {
	track("theme_toggle");
}

export function trackSaleBannerClick(app: string) {
	track("sale_banner_click", { app });
}

/** Apple ct: <ai_source|utm_source|web>-<slug>-<placement>, max 40 chars. */
export function campaignToken(slug: string, placement: Placement): string {
	const src = (aiSource() || "web").replace(/[^a-zA-Z0-9_]/g, "").slice(0, 16);
	return `${src}-${slug}-${placement}`.slice(0, 40);
}

export function withAppStoreCampaign(
	url: string,
	slug: string,
	placement: Placement,
): string {
	if (!url) return url;
	const u = new URL(url);
	const ct = campaignToken(slug, placement);
	u.searchParams.set("ct", ct);
	u.searchParams.set("mt", "8");
	if (APPLE_PROVIDER_TOKEN) u.searchParams.set("pt", APPLE_PROVIDER_TOKEN);
	return u.toString();
}

export function withPlayReferrer(
	url: string,
	slug: string,
	placement: Placement,
): string {
	if (!url) return url;
	const src = aiSource() || "web";
	const referrer = `utm_source=${encodeURIComponent(src)}&utm_medium=web&utm_campaign=${encodeURIComponent(`${slug}-${placement}`)}`;
	const u = new URL(url);
	u.searchParams.set("referrer", referrer);
	return u.toString();
}
