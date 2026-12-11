/**
 * Scripted lines for the hero demo. The visitor plays seat 2. Ada, Bo and Mira are scripted, and
 * each scripted line follows the game's rule: it knows nothing about the story except the last
 * word of the line before it. Bo's line is built around whatever word the visitor ends on.
 */
export type DemoStory = {
	/** Line 1, by Ada. The visitor sees only its last word. */
	opener: string;
	/** A ready-made line 2 for visitors who would rather not type. */
	sample: string;
	/** Line 3, by Bo: the text before and after the visitor's last word. */
	reply: [before: string, after: string];
	/** Line 4, by Mira. It picks up the last word of Bo's line. */
	closer: string;
};

export const demoPlayers = ["Ada", "You", "Bo", "Mira"] as const;

export const demoStories: DemoStory[] = [
	{
		opener: "Grandpa brought a goose to his job interview.",
		sample: "The interview ended when the goose asked for a raise.",
		reply: [
			"“",
			"” was the one word the parrot knew, and it said it at funerals.",
		],
		closer: "Funerals in this town always end with a polka.",
	},
	{
		opener: "The dentist kept a small horse in the waiting room.",
		sample: "Every room in the house smelled of toast and regret.",
		reply: ["Somebody had painted “", "” across the town hall in pink."],
		closer: "The submarine came in pink, so the navy bought nine.",
	},
	{
		opener: "Each Tuesday the lighthouse keeper mailed soup to the moon.",
		sample: "The moon wrote back and asked for less salt.",
		reply: ["Nobody could spell “", "”, so the wedding moved to a canoe."],
		closer: "The canoe sank slowly, which gave everyone time for cake.",
	},
];
