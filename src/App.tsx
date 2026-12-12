import { Fragment, useEffect, useRef, useState } from "react";
import { ThemeToggle } from "./apps/shared/ThemeToggle";
import { applyTheme } from "./apps/shared/themePreference";
import { CommandLine, MatrixRain, Prompt, TerminalLine } from "./component";
import { cursorDelay, intro, KNOWN_COMMANDS, TYPING_SPEED } from "./const";
import {
	SkipContext,
	useDraggable,
	useKonami,
	useResizable,
	useTerminalSize,
} from "./hook";
import { useBlogPosts } from "./hook/useBlogPosts";
import { getCommandOutput, highlightCommand } from "./util";

declare global {
	interface Window {
		klaro: { show: (arg1: undefined, arg2: boolean) => void };
		// Set by the inline script in index.html, which listens for Escape before this bundle loads.
		__introKey?: (e: KeyboardEvent) => void;
		__introSkipped?: boolean;
	}
}

type HistoryEntry = {
	command: string;
	output: React.ReactNode;
};

const App = () => {
	useEffect(() => {
		const sync = () => applyTheme();
		const system = matchMedia("(prefers-color-scheme: dark)");
		system.addEventListener("change", sync);
		window.addEventListener("storage", sync);
		window.addEventListener("pageshow", sync);
		return () => {
			system.removeEventListener("change", sync);
			window.removeEventListener("storage", sync);
			window.removeEventListener("pageshow", sync);
		};
	}, []);

	const [showEasterEgg, setShowEasterEgg] = useState(false);
	const [isMinimized, setIsMinimized] = useState(false);
	const [isMaximized, setIsMaximized] = useState(false);
	const [isHidden, setIsHidden] = useState(false);
	const posts = useBlogPosts();
	const [lastLogin] = useState(() => new Date());
	const [replayKey, setReplayKey] = useState(0);
	const [skipped, setSkipped] = useState(() => {
		if (
			window.__introSkipped === true ||
			window.matchMedia("(prefers-reduced-motion: reduce)").matches
		)
			return true;
		try {
			return localStorage.getItem("liorp_intro_seen") === "1";
		} catch {
			return false;
		}
	});
	const [typingDone, setTypingDone] = useState(false);
	const animationComplete = skipped || typingDone;
	const [userInput, setUserInput] = useState("");
	const [commandHistory, setCommandHistory] = useState<HistoryEntry[]>([]);
	const [historyIndex, setHistoryIndex] = useState(-1);
	const [footerTime, setFooterTime] = useState(new Date());
	const inputRef = useRef<HTMLInputElement>(null);
	const terminalRef = useRef<HTMLDivElement>(null);
	const terminalBodyRef = useRef<HTMLDivElement>(null);

	const { position, isDragging, handleMouseDown, resetPosition } =
		useDraggable(isMaximized);
	const { size, isResizing, handleResizeStart, resetSize } = useResizable();
	const terminalSize = useTerminalSize(terminalRef);

	useEffect(() => {
		if (!terminalBodyRef.current) return;

		const scrollToBottom = () => {
			if (terminalBodyRef.current) {
				terminalBodyRef.current.scrollTop =
					terminalBodyRef.current.scrollHeight;
			}
		};

		const observer = new MutationObserver(scrollToBottom);
		observer.observe(terminalBodyRef.current, {
			childList: true,
			subtree: true,
			characterData: true,
		});

		return () => observer.disconnect();
	}, []);

	const replay = () => {
		window.__introSkipped = false;
		setSkipped(false);
		setTypingDone(false);
		setReplayKey((key) => key + 1);
		setCommandHistory([]);
		setHistoryIndex(-1);
		setUserInput("");
		terminalBodyRef.current?.scrollTo(0, 0);
	};

	const handleTerminalClick = (event: React.MouseEvent) => {
		const target = event.target;
		if (
			!(target instanceof Element) ||
			target.closest("a, button") ||
			window.getSelection()?.toString()
		)
			return;
		if (
			window.matchMedia("(pointer: coarse)").matches &&
			!target.closest(".prompt-row")
		)
			return;
		inputRef.current?.focus();
	};

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setUserInput(e.target.value);
	};

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.ctrlKey && e.key.toLowerCase() === "l") {
			e.preventDefault();
			setCommandHistory([]);
			setHistoryIndex(-1);
		} else if (e.ctrlKey && e.key.toLowerCase() === "c") {
			e.preventDefault();
			setCommandHistory((prev) => [
				...prev,
				{ command: `${userInput}^C`, output: null },
			]);
			setUserInput("");
			setHistoryIndex(-1);
		} else if (e.key === "Tab" && !e.shiftKey) {
			const matches = KNOWN_COMMANDS.filter((name) =>
				name.startsWith(userInput.toLowerCase()),
			);
			if (!matches.length) return;
			e.preventDefault();
			if (matches.length === 1) setUserInput(matches[0]);
			else
				setCommandHistory((prev) => [
					...prev,
					{ command: userInput, output: matches.join(" · ") },
				]);
		} else if (e.key === "Enter") {
			const cmd = userInput.trim();

			if (!cmd) {
				setCommandHistory((prev) => [...prev, { command: "", output: null }]);
				setUserInput("");
				return;
			}

			const output = getCommandOutput(cmd, posts);

			if (output === "__REPLAY__") replay();
			else if (output === "__CLEAR__") {
				setCommandHistory([]);
			} else if (output === "__HISTORY__") {
				const historyOutput = (
					<div className="text-(--term-muted)">
						{commandHistory.map((entry, i) => (
							<div key={i}>
								{i + 1} {entry.command}
							</div>
						))}
						<div>{commandHistory.length + 1} history</div>
					</div>
				);
				setCommandHistory((prev) => [
					...prev,
					{ command: "history", output: historyOutput },
				]);
			} else {
				setCommandHistory((prev) => [...prev, { command: userInput, output }]);
			}
			setUserInput("");
			setHistoryIndex(-1);
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			if (commandHistory.length > 0) {
				const newIndex =
					historyIndex < commandHistory.length - 1
						? historyIndex + 1
						: historyIndex;
				setHistoryIndex(newIndex);
				setUserInput(
					commandHistory[commandHistory.length - 1 - newIndex]?.command || "",
				);
			}
		} else if (e.key === "ArrowDown") {
			e.preventDefault();
			if (historyIndex > 0) {
				const newIndex = historyIndex - 1;
				setHistoryIndex(newIndex);
				setUserInput(
					commandHistory[commandHistory.length - 1 - newIndex]?.command || "",
				);
			} else if (historyIndex === 0) {
				setHistoryIndex(-1);
				setUserInput("");
			}
		}
	};

	useKonami(() => setShowEasterEgg((v) => !v));

	const handleMinimize = () => {
		setIsMaximized(false);
		setIsMinimized((v) => !v);
	};

	const handleMaximize = () => {
		setIsMinimized(false);
		setIsMaximized((v) => !v);
		if (!isMaximized) {
			resetPosition();
			resetSize();
		}
	};

	useEffect(() => {
		if (animationComplete) {
			try {
				localStorage.setItem("liorp_intro_seen", "1");
			} catch {
				/* Storage may be disabled. */
			}
			return;
		}
		const timer = setTimeout(() => setTypingDone(true), cursorDelay);
		return () => clearTimeout(timer);
	}, [animationComplete]);

	// Escape does what the Skip button does. The listener sits on the document in the capture
	// phase, so nothing below it can stop the key first. Key up counts too: a browser that
	// takes the key down for itself (stop loading, leave full screen) still sends the key up.
	useEffect(() => {
		// This listener takes over from the one in index.html, which covered the time before it.
		if (window.__introKey) {
			document.removeEventListener("keydown", window.__introKey, true);
			document.removeEventListener("keyup", window.__introKey, true);
			window.__introKey = undefined;
		}
		if (animationComplete) return;
		if (window.__introSkipped) {
			setSkipped(true);
			return;
		}
		const handleEscape = (e: KeyboardEvent) => {
			if (e.key === "Escape" || e.key === "Esc" || e.code === "Escape")
				setSkipped(true);
		};
		document.addEventListener("keydown", handleEscape, true);
		document.addEventListener("keyup", handleEscape, true);
		return () => {
			document.removeEventListener("keydown", handleEscape, true);
			document.removeEventListener("keyup", handleEscape, true);
		};
	}, [animationComplete]);

	useEffect(() => {
		const interval = setInterval(() => setFooterTime(new Date()), 1000);
		return () => clearInterval(interval);
	}, []);

	const currentDate = lastLogin.toLocaleDateString("en-US", {
		weekday: "short",
		year: "numeric",
		month: "short",
		day: "numeric",
	});

	const currentTime = lastLogin.toLocaleTimeString("en-US", {
		hour: "2-digit",
		minute: "2-digit",
	});

	return (
		<SkipContext value={skipped}>
			<a
				href="#main"
				className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-[#00ff41] focus:px-4 focus:py-3 focus:text-black focus:outline-none"
			>
				Skip to content
			</a>
			<div className="profile-behind">
				<img src="/profile-photo.webp" alt="Lior Pollak" />
			</div>

			<main id="main" className="terminal-container crt-flicker">
				<h1 className="sr-only">Lior Pollak — Cofounder &amp; CTO</h1>
				<MatrixRain />

				<div className="h-full w-full flex flex-col items-center justify-center relative z-10">
					<div
						ref={terminalRef}
						inert={isHidden}
						className={`terminal-window ${isMinimized ? "terminal-minimized" : ""} ${isMaximized ? "terminal-maximized" : ""} ${isHidden ? "terminal-hidden" : ""} ${isResizing ? "terminal-resizing" : ""}`}
						style={
							!isMaximized
								? {
										transform: `translate(${position.x}px, ${position.y}px)`,
										transition:
											isDragging || isResizing
												? "none"
												: "transform 0.1s ease-out",
										...(size.width && { width: size.width }),
										...(!isMinimized && size.height && { height: size.height }),
									}
								: undefined
						}
					>
						{!isMaximized && !isMinimized && (
							<>
								<div
									className="resize-handle resize-n"
									onMouseDown={(e) => handleResizeStart("n", e)}
								/>
								<div
									className="resize-handle resize-s"
									onMouseDown={(e) => handleResizeStart("s", e)}
								/>
								<div
									className="resize-handle resize-e"
									onMouseDown={(e) => handleResizeStart("e", e)}
								/>
								<div
									className="resize-handle resize-w"
									onMouseDown={(e) => handleResizeStart("w", e)}
								/>
								<div
									className="resize-handle resize-ne"
									onMouseDown={(e) => handleResizeStart("ne", e)}
								/>
								<div
									className="resize-handle resize-nw"
									onMouseDown={(e) => handleResizeStart("nw", e)}
								/>
								<div
									className="resize-handle resize-se"
									onMouseDown={(e) => handleResizeStart("se", e)}
								/>
								<div
									className="resize-handle resize-sw"
									onMouseDown={(e) => handleResizeStart("sw", e)}
								/>
							</>
						)}

						<div
							className={`terminal-header ${!isMaximized ? "terminal-draggable" : ""}`}
							onMouseDown={handleMouseDown}
							onDoubleClick={(e) => {
								if (!(e.target instanceof HTMLButtonElement)) handleMaximize();
							}}
						>
							<button
								type="button"
								onMouseDown={(e) => e.stopPropagation()}
								className="terminal-btn terminal-btn-close"
								onClick={() => setIsHidden(true)}
								aria-label="Close"
							/>
							<button
								type="button"
								onMouseDown={(e) => e.stopPropagation()}
								className="terminal-btn terminal-btn-minimize"
								onClick={handleMinimize}
								aria-label="Minimize"
							/>
							<button
								type="button"
								onMouseDown={(e) => e.stopPropagation()}
								className="terminal-btn terminal-btn-maximize"
								onClick={handleMaximize}
								aria-label="Maximize"
							/>
							<div className="terminal-title truncate pr-[104px]">
								lior@dev:~ -- zsh -- {terminalSize.cols}x{terminalSize.rows}
							</div>
						</div>

						<div className="terminal-theme">
							<ThemeToggle />
						</div>
						{!isMinimized && (
							<button
								type="button"
								className="skill-tag absolute top-[10px] right-[52px] min-h-6 min-w-11 cursor-pointer"
								onClick={animationComplete ? replay : () => setSkipped(true)}
								aria-label={
									animationComplete
										? "replay typing animation"
										: "skip [esc], skip typing animation"
								}
							>
								{animationComplete ? (
									"replay"
								) : (
									<>
										skip<span className="hidden md:inline"> [esc]</span>
									</>
								)}
							</button>
						)}

						<div
							ref={terminalBodyRef}
							className="terminal-body"
							onClick={handleTerminalClick}
						>
							<div key={replayKey}>
								<span className="text-(--term-muted)">
									Last login: {currentDate} {currentTime} on ttys001
								</span>
								{intro.map(({ command, delay, typingDelay, outputDelay }) => (
									<Fragment key={command}>
										<CommandLine
											command={command}
											delay={delay}
											typingDelay={typingDelay}
											typingSpeed={TYPING_SPEED}
											cursorUntil={outputDelay}
										/>
										<TerminalLine delay={outputDelay}>
											{getCommandOutput(command, posts)}
										</TerminalLine>
									</Fragment>
								))}
								<TerminalLine delay={cursorDelay - 100}>
									<div className="mt-6 text-(--term-muted) text-xs">
										hint: type 'help' for commands · tab to complete · try the
										konami code
									</div>
								</TerminalLine>
							</div>
							{showEasterEgg && (
								<TerminalLine>
									<div className="mt-4 p-4 border border-[#ff3333] bg-[#ff333310]">
										<span className="text-(--term-red)">
											[ACHIEVEMENT UNLOCKED]
										</span>
										<br />
										<span className="text-(--term-muted)">
											You found the secret! You're clearly someone who pays
											attention to details.
										</span>
									</div>
								</TerminalLine>
							)}

							{commandHistory.map((entry, index) => (
								<div key={index} className="mb-2">
									<div>
										<Prompt />
										{highlightCommand(entry.command)}
									</div>
									{entry.output && (
										<div className="mt-1 ml-0">{entry.output}</div>
									)}
								</div>
							))}

							{animationComplete && (
								<div className="mt-6 prompt-row">
									<Prompt />
									{highlightCommand(userInput)}
									<span className="cursor" />
									<input
										ref={inputRef}
										aria-label="Terminal command"
										type="text"
										value={userInput}
										onChange={handleInputChange}
										onKeyDown={handleKeyDown}
										className="terminal-input"
										autoComplete="off"
										spellCheck={false}
									/>
								</div>
							)}
						</div>

						<div className="terminal-footer">
							<span>PID: 1337</span>
							<span className="usage-bar">
								<span className="usage-label">CPU</span>[
								<span className="bar-fill">|</span>
								<span className="bar-empty">---------</span>]
								<span className="usage-pct">3.1%</span>
							</span>
							<span className="usage-bar">
								<span className="usage-label">MEM</span>[
								<span className="bar-fill">||||</span>
								<span className="bar-empty">------</span>]
								<span className="usage-pct">42%</span>
							</span>
							<span>
								{footerTime.toLocaleDateString("en-US", {
									weekday: "short",
									month: "short",
									day: "numeric",
								})}{" "}
								{footerTime.toLocaleTimeString("en-US", {
									hour: "2-digit",
									minute: "2-digit",
									second: "2-digit",
								})}
							</span>
						</div>
					</div>

					{isHidden ? (
						<button
							type="button"
							className="absolute rounded-full border border-(--term-green) bg-(--term-bg) px-5 py-2 cursor-pointer hover:bg-[#00ff4114] focus-visible:outline-2"
							onClick={() => {
								setIsMinimized(false);
								setIsHidden(false);
							}}
						>
							$ open terminal
						</button>
					) : (
						<div className="text-center mt-8 text-(--term-muted) text-xs">
							<span className="text-(--term-muted)">{">"}</span> Crafted with{" "}
							<span className="text-(--term-red)">{"<3"}</span> using React +
							TypeScript
						</div>
					)}
				</div>
			</main>
		</SkipContext>
	);
};

export default App;
