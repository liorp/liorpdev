// A row in a listing: a link when it has a url, a button when it has onClick.
export type Project = {
	name: string;
	description: string;
	icon: string;
	url?: string;
	onClick?: () => void;
};

export const projects: Project[] = [
	{
		name: "agent-course",
		description: "AI agent harness development, hands-on building with LLMs",
		url: "https://agent-course.liorp.dev/",
		icon: "/project-icons/agent-course.svg",
	},
	{
		name: "blog",
		description: "Tech & AI thoughts, deep dives into software engineering",
		url: "https://blog.liorp.dev/",
		icon: "/project-icons/blog.png",
	},
	{
		name: "milan",
		description: "Hebrew word game, daily puzzle challenge",
		url: "https://milan.liorp.dev/",
		icon: "/project-icons/milan.png",
	},
	{
		name: "hzi",
		description: "Smart electricity calculator, optimize your energy usage",
		url: "https://hzi.liorp.dev/",
		icon: "/project-icons/hzi.png",
	},
	{
		name: "fireplace",
		description: "Retirement location finder, discover your ideal destination",
		url: "https://fireplace.liorp.dev/",
		icon: "/project-icons/fireplace.png",
	},
	{
		name: "cmprsr",
		description: "Learn compression algorithms, interactive visualizations",
		url: "https://cmprsr.liorp.dev/",
		icon: "/project-icons/cmprsr.png",
	},
	{
		name: "analytics",
		description: "Privacy preferences, manage your data settings",
		icon: "/project-icons/analytics.png",
		onClick: () => window.klaro?.show(undefined, true),
	},
];

// iOS apps with a page on this site (/<slug>/). A short list kept here because
// src/apps/data.gen.ts would add every store listing to the home bundle.
export const apps: Project[] = [
	{
		name: "Evade",
		description: "A fast arcade dodging game for quick runs.",
		url: "/evade/",
		icon: "/evade/icon.png",
	},
	{
		name: "TaleMe",
		description: "A party word game. Each player sees only the last word.",
		url: "/taleme/",
		icon: "/taleme/icon.png",
	},
	{
		name: "Offcut",
		description: "A feet, inch and fraction calculator for builders.",
		url: "/offcut/",
		icon: "/offcut/icon.png",
	},
	{
		name: "Cashout",
		description: "A tip log for servers that shows what you earn per hour.",
		url: "/cashout/",
		icon: "/cashout/icon.png",
	},
	{
		name: "HeatCheck",
		description: "The WBGT heat forecast and practice guidance for coaches.",
		url: "/heatcheck/",
		icon: "/heatcheck/icon.png",
	},
	{
		name: "Cuecard",
		description: "A teleprompter that keeps your script beside the lens.",
		url: "/cuecard/",
		icon: "/cuecard/icon.png",
	},
	{
		name: "Acreage",
		description: "Measure land area by tapping its corners on a map.",
		url: "/acreage/",
		icon: "/acreage/icon.png",
	},
	{
		name: "DeepWave",
		description: "Your deep sleep, sleep score and sleep age from your watch.",
		url: "/deepwave/",
		icon: "/deepwave/icon.png",
	},
	{
		name: "HeyFitt",
		description: "Plan workouts and record meals offline.",
		url: "/heyfitt/",
		icon: "/heyfitt/icon.png",
	},
	{
		name: "Liftwind",
		description: "Wind, gusts and Kp against your drone's limits.",
		url: "/liftwind/",
		icon: "/liftwind/icon.png",
	},
	{
		name: "Wanderink",
		description: "A map of every country you have been.",
		url: "/wanderink/",
		icon: "/wanderink/icon.png",
	},
	{
		name: "Windhold",
		description: "Which hunting stand the wind favors today.",
		url: "/windhold/",
		icon: "/windhold/icon.png",
	},
];

export const skills = [
	"AI/ML",
	"LLMs & Agents",
	"Systems Architecture",
	"Platform Engineering",
	"Engineering Leadership",
	"Product Strategy",
	"Python",
	"TypeScript",
	"PostgreSQL",
	"Kubernetes",
	"Cloud Infrastructure",
];

export type SocialLink = {
	name: string;
	url: string;
	icon: string;
};

export const socialLinks: SocialLink[] = [
	{ name: "GitHub", url: "https://github.com/liorp", icon: "gh" },
	{
		name: "LinkedIn",
		url: "https://www.linkedin.com/in/lior-pollak/",
		icon: "in",
	},
	{ name: "X", url: "https://x.com/LiorPollak", icon: "x" },
];
