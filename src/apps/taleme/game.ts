/**
 * The two rules the demo shares with the app, ported from ~/Web/apps/taleme/src/game.ts.
 * Keep them identical: scripts in the report check them against the app's own test cases.
 */

/** Trims and collapses whitespace. Throws the app's message when the line is not playable. */
export function cleanText(value: string, max = 500): string {
	// biome-ignore lint/suspicious/noControlCharactersInRegex: same control-character guard as the app
	if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value))
		throw new Error("Please use plain text.");
	const text = value.replace(/\s+/gu, " ").trim();
	if (!text || [...text].length > max || !/[\p{L}\p{N}]/u.test(text))
		throw new Error(`Write 1 to ${max} characters with at least one word.`);
	return text;
}

// Words keep combining marks and the Persian joiners (U+200C, U+200D). Apostrophes, Hebrew
// geresh and gershayim, hyphens and digit separators (3.50, 10:30) join parts of one word.
const WORD = "[\\p{L}\\p{N}][\\p{L}\\p{M}\\p{N}‌‍]*";
const JOIN = "(?:[’'׳״-]|(?<=\\p{N})[.,:](?=\\p{N}))";
const WORDS = new RegExp(`${WORD}(?:${JOIN}${WORD})*`, "gu");

/** The one word the next player sees. */
export function finalWord(text: string): string {
	return text.match(WORDS)?.at(-1) ?? "";
}

/** A line cut around its final word, the way the app marks it on the reveal screen. */
export function splitFinal(text: string): {
	head: string;
	word: string;
	tail: string;
} {
	const word = finalWord(text);
	const at = word ? text.lastIndexOf(word) : -1;
	if (at < 0) return { head: text, word: "", tail: "" };
	return {
		head: text.slice(0, at),
		word,
		tail: text.slice(at + word.length),
	};
}
