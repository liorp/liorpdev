// Use the same timing while the core loads or if WebAssembly is disabled.
let core: WebAssembly.Exports | undefined;
export async function loadCore() {
	const { default: init } = await import("./scroll.wasm?init");
	core = (await init()).exports;
}

export function scrollStep(
	offset: number,
	dt: number,
	rate: number,
	end: number,
) {
	const step = core?.scroll_step;
	return typeof step === "function"
		? step(offset, dt, rate, end)
		: Math.min(offset + Math.max(0, dt) * rate, end);
}

/**
 * The prompter's rules, with the same numbers as the app
 * (App/Domain/PrompterSettings.swift and App/Prompter/PrompterUIView.swift).
 */

export type Range = { min: number; max: number };

export const speedRange: Range = { min: 1, max: 20 };
export const fontRange: Range = { min: 24, max: 96 };
export const fontStep = 4;
/** The app's steps for the arrow keys and a page turner. */
export const keyStepLines = 2;

export const defaults = {
	fontSize: 44,
	speed: 4,
	/** Seconds before the first scroll. */
	countdown: 3,
};

/**
 * Where the line being read sits, as a fraction of the glass height from the top. The app's
 * default is 0.22 of the screen. Here the lens sits inside the glass, so the line is a little lower.
 */
export const readingLine = 0.3;

export const clamp = (value: number, range: Range) =>
	Math.min(Math.max(value, range.min), range.max);

/** Scroll speed for a given line height. At speed 10 the text moves one line a second. */
export function pointsPerSecond(speed: number, lineHeight: number) {
	const rate = core?.points_per_second;
	return typeof rate === "function"
		? rate(speed, lineHeight)
		: (speed / 10) * lineHeight;
}

export const adjustSpeed = (speed: number, step: number) =>
	clamp(speed + step, speedRange);

export const adjustFont = (size: number, step: number) =>
	clamp(size + step, fontRange);

/** One laid-out line: its top inside the script and the words on it. */
export type Line = { top: number; first: number; last: number };

/**
 * The line on the reading line. Like the app (tokenIndexAtReadingLine) it looks half a line
 * below the offset. Between two paragraphs it picks the line that is arriving.
 */
export function lineAt(lines: Line[], offset: number, lineHeight: number) {
	const y = offset + lineHeight * 0.5;
	const index = lines.findIndex((line) => line.top + lineHeight > y);
	return index === -1 ? lines.length - 1 : index;
}

/** The line that holds a word. */
export function lineOfWord(lines: Line[], word: number) {
	const index = lines.findIndex((l) => word >= l.first && word <= l.last);
	return index === -1 ? 0 : index;
}

/** Average reading pace for a script of `words` that travels `distance` at `pxPerSecond`. */
export function wordsPerMinute(
	words: number,
	distance: number,
	pxPerSecond: number,
) {
	if (distance <= 0 || pxPerSecond <= 0) return 0;
	return Math.round((words / (distance / pxPerSecond)) * 60);
}
