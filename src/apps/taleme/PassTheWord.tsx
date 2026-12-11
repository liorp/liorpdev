import {
	type CSSProperties,
	type FormEvent,
	Fragment,
	type KeyboardEvent,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { type DemoStory, demoPlayers, demoStories } from "./demoStories";
import { cleanText, finalWord, splitFinal } from "./game";

type Stage = "write" | "chain" | "reveal";

/** Chain steps: 0 your line is readable, 1 it is inked and Bo writes, 2 Mira writes, 3 all in. */
const LAST_STEP = 3;
const STEP_AT = [450, 1900, 3300];

const upperFirst = (word: string) => {
	const [first = "", ...rest] = [...word];
	return first.toLocaleUpperCase() + rest.join("");
};

/** True when the visitor asked the system for less motion. Follows the setting live. */
function usePrefersReducedMotion() {
	const query = "(prefers-reduced-motion: reduce)";
	const [reduced, setReduced] = useState(
		() => window.matchMedia(query).matches,
	);
	useEffect(() => {
		const media = window.matchMedia(query);
		const update = () => setReduced(media.matches);
		media.addEventListener("change", update);
		return () => media.removeEventListener("change", update);
	}, []);
	return reduced;
}

/** Bo's line. Bo knows one thing about the story: the visitor's last word. */
function replyFor(story: DemoStory, word: string) {
	const [before, after] = story.reply;
	const opensSentence = before.trim().length <= 1;
	return `${before}${opensSentence ? upperFirst(word) : word}${after}`;
}

function Token({ seat, mini = false }: { seat: number; mini?: boolean }) {
	return (
		<span
			className={mini ? "tm-token tm-token-mini" : "tm-token"}
			data-seat={seat}
			aria-hidden="true"
		>
			{seat + 1}
		</span>
	);
}

/**
 * One story line. While inked, every word but the last sits under its own ink bar, and the
 * text is hidden from assistive tech too. The bars wipe on and off with a transform.
 */
function Line({
	text,
	seat,
	inked,
	row,
	auto,
}: {
	text: string;
	seat: number;
	inked: boolean;
	/** Position in the reveal order. Sets the stagger. */
	row: number;
	/** The visitor's own line may be right-to-left. */
	auto?: boolean;
}) {
	const { head, word, tail } = splitFinal(text);
	const words = head.trim() ? head.trim().split(/\s+/u) : [];
	const joined = head.length > 0 && !/\s$/u.test(head);
	return (
		<li
			className="tm-line"
			data-ink={inked ? "on" : "off"}
			style={{ "--row": row } as CSSProperties}
		>
			<span className="tm-author">
				<Token seat={seat} mini />
				{demoPlayers[seat]}
			</span>
			<p
				className="tm-line-text"
				dir={auto ? "auto" : "ltr"}
				aria-hidden={inked || undefined}
			>
				{words.map((w, i) => (
					<Fragment key={i}>
						<span
							className="tm-w"
							style={{ "--d": Math.min(i, 14) } as CSSProperties}
						>
							{w}
						</span>
						{i < words.length - 1 || !joined ? " " : ""}
					</Fragment>
				))}
				<mark>{word}</mark>
				{tail}
			</p>
			{inked && (
				<span className="sr-only">Hidden line. Its last word is {word}.</span>
			)}
		</li>
	);
}

/** A seat that has not written yet, or is writing now. */
function Pending({
	seat,
	writing,
	clue,
}: {
	seat: number;
	writing: boolean;
	clue: string;
}) {
	return (
		<li className="tm-line tm-line-pending" data-writing={writing}>
			<span className="tm-author">
				<Token seat={seat} mini />
				{demoPlayers[seat]}
			</span>
			{writing ? (
				<p className="tm-writing">
					<span className="tm-typing" aria-hidden="true">
						<i />
						<i />
						<i />
					</span>
					<span>
						sees only <strong dir="auto">…{clue}</strong>
					</span>
				</p>
			) : (
				<p className="tm-waiting">Waiting for a word</p>
			)}
		</li>
	);
}

/**
 * The hero demo: a four-line round of TaleMe. The visitor writes line 2 from a one-word clue,
 * their last word is handed to a scripted player, and the story is revealed. Nothing leaves
 * the page: there is no network call and nothing is stored.
 */
export function PassTheWord({ className }: { className?: string }) {
	const reduced = usePrefersReducedMotion();
	const [round, setRound] = useState(0);
	const [stage, setStage] = useState<Stage>("write");
	const [draft, setDraft] = useState("");
	const [error, setError] = useState("");
	const [line, setLine] = useState("");
	const [step, setStep] = useState(0);

	const ids = useId();
	const input = useRef<HTMLTextAreaElement>(null);
	const revealButton = useRef<HTMLButtonElement>(null);
	const storyHeading = useRef<HTMLHeadingElement>(null);
	const moved = useRef(false);

	const story = demoStories[round % demoStories.length];
	const clue = finalWord(story.opener);
	const yourWord = finalWord(line);
	const reply = replyFor(story, yourWord);
	const lines = [story.opener, line, reply, story.closer];

	// The scripted players take their turns on a timer. Reduced motion skips the wait.
	useEffect(() => {
		if (stage !== "chain") return;
		if (reduced) {
			setStep(LAST_STEP);
			return;
		}
		const timers = STEP_AT.map((at, i) =>
			window.setTimeout(() => setStep(i + 1), at),
		);
		return () => {
			for (const timer of timers) window.clearTimeout(timer);
		};
	}, [stage, reduced]);

	// Keep keyboard focus inside the sheet when the stage changes. Never on first render.
	useEffect(() => {
		if (!moved.current) return;
		const target =
			stage === "write"
				? input.current
				: stage === "chain"
					? revealButton.current
					: storyHeading.current;
		target?.focus({ preventScroll: true });
	}, [stage]);

	function pass(event?: FormEvent) {
		event?.preventDefault();
		try {
			setLine(cleanText(draft));
		} catch (problem) {
			setError(problem instanceof Error ? problem.message : String(problem));
			input.current?.focus();
			return;
		}
		setError("");
		setStep(0);
		moved.current = true;
		setStage("chain");
	}

	function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
		if (event.key !== "Enter" || event.shiftKey) return;
		if (event.nativeEvent.isComposing) return;
		event.preventDefault();
		pass();
	}

	function playAgain() {
		setRound((n) => n + 1);
		setDraft("");
		setLine("");
		setError("");
		setStep(0);
		moved.current = true;
		setStage("write");
	}

	// Lines written so far, and the line being written now (the app's meter shows both).
	const written =
		stage === "write" ? 1 : stage === "reveal" ? 4 : Math.max(2, step + 1);
	const meter = Math.min(written + 1, 4);
	const status =
		stage === "write"
			? "Ada wrote line 1. You see only its last word."
			: stage === "reveal"
				? "This demo plays four lines. The app plays ten."
				: step === 0
					? "Your line is in. Bo gets its last word."
					: step === 1
						? `Bo sees only “${yourWord}” and writes line 3.`
						: step === 2
							? `Mira sees only “${finalWord(reply)}” and writes line 4.`
							: "All four lines are in. Each writer saw one word.";

	return (
		<section
			className={`tm-sheet${className ? ` ${className}` : ""}`}
			aria-labelledby={`${ids}-title`}
			data-stage={stage}
		>
			<h2 id={`${ids}-title`} className="sr-only">
				Demo: play a four-line round
			</h2>

			<div className="tm-sheet-head">
				<span className="tm-brand" aria-hidden="true">
					tale<span>me</span>
				</span>
				<span className="tm-tag">Demo</span>
			</div>

			<div className="tm-meter">
				<span className="tm-meter-bars" aria-hidden="true">
					{[0, 1, 2, 3].map((i) => (
						<span
							key={i}
							data-state={
								i < written
									? "done"
									: i === written && stage !== "reveal"
										? "current"
										: "open"
							}
						/>
					))}
				</span>
				<span className="tm-meter-count">
					<span className="sr-only">Line </span>
					{meter}
					<small>
						<span className="sr-only"> of </span>
						<span aria-hidden="true">/</span>4
					</small>
				</span>
			</div>

			<p className="tm-status" role="status">
				{status}
			</p>

			{stage === "write" && (
				<form className="tm-write" onSubmit={pass} noValidate>
					<div className="tm-slip">
						<span className="tm-tape" aria-hidden="true" />
						<div className="tm-slip-edge">
							<div className="tm-slip-paper">
								<span className="tm-slip-label">
									<Token seat={1} mini />
									You, your word
								</span>
								<strong className="tm-clue" key={clue}>
									{clue}
								</strong>
							</div>
						</div>
					</div>
					<label className="sr-only" htmlFor={`${ids}-input`}>
						Your sentence
					</label>
					<textarea
						ref={input}
						id={`${ids}-input`}
						className="tm-input"
						rows={4}
						dir="auto"
						maxLength={500}
						enterKeyHint="send"
						placeholder="Write your sentence…"
						value={draft}
						aria-invalid={error ? true : undefined}
						aria-describedby={error ? `${ids}-error` : `${ids}-note`}
						onChange={(e) => {
							setDraft(e.target.value);
							if (error) setError("");
						}}
						onKeyDown={onKeyDown}
					/>
					{error && (
						<p id={`${ids}-error`} className="tm-error" role="alert">
							{error}
						</p>
					)}
					<button type="submit" className="tm-button tm-button-primary">
						Pass the word
					</button>
					<button
						type="button"
						className="tm-text-button"
						onClick={() => {
							setDraft(story.sample);
							setError("");
							input.current?.focus();
						}}
					>
						Use a sample line
					</button>
					<p id={`${ids}-note`} className="tm-note">
						Ada, Bo and Mira are scripted. Your line stays in this browser.
					</p>
				</form>
			)}

			{stage !== "write" && (
				<div className="tm-play">
					{stage === "reveal" && (
						<div className="tm-reveal-head">
							<h3 ref={storyHeading} tabIndex={-1}>
								Your story
							</h3>
							<span className="tm-stamp" aria-hidden="true">
								Unredacted
							</span>
						</div>
					)}
					<ol className="tm-lines">
						{lines.map((text, seat) => {
							const landed = stage === "reveal" || seat < 2 || step >= seat;
							if (!landed)
								return (
									<Pending
										key={seat}
										seat={seat}
										writing={step === seat - 1}
										clue={seat === 2 ? yourWord : finalWord(reply)}
									/>
								);
							return (
								<Line
									key={seat}
									text={text}
									seat={seat}
									row={seat}
									auto={seat === 1}
									inked={stage === "chain" && (seat !== 1 || step >= 1)}
								/>
							);
						})}
					</ol>
					{stage === "chain" ? (
						<button
							ref={revealButton}
							type="button"
							className="tm-button tm-button-primary"
							data-ready={step >= LAST_STEP}
							onClick={() => setStage("reveal")}
						>
							Reveal the story
						</button>
					) : (
						<>
							<p className="tm-credit">A story by Ada, you, Bo and Mira.</p>
							<button
								type="button"
								className="tm-button tm-button-secondary"
								onClick={playAgain}
							>
								Play another round
							</button>
						</>
					)}
				</div>
			)}
		</section>
	);
}
