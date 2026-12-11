import { type ReactNode, useContext, useEffect, useState } from "react";
import { KNOWN_COMMANDS } from "../../const";
import { SkipContext, useReveal } from "../../hook";
import { Prompt } from "./Prompt";

const DEFAULT_TYPING_SPEED = 30;

const highlightCommand = (input: string): ReactNode => {
	if (!input) return null;
	const parts = input.split(/(\s+)/);
	const cmd = parts[0]?.toLowerCase();
	const isKnown = KNOWN_COMMANDS.includes(cmd);

	return (
		<>
			<span className={isKnown ? "text-[#00ff41]" : "text-[#e4e4e7]"}>
				{parts[0]}
			</span>
			<span className="text-[#e4e4e7]">{parts.slice(1).join("")}</span>
		</>
	);
};

type CommandLineProps = {
	command: string;
	delay?: number;
	typingDelay?: number;
	typingSpeed?: number;
	cursorUntil?: number;
};

export const CommandLine = ({
	command,
	delay = 0,
	typingDelay = 0,
	typingSpeed = DEFAULT_TYPING_SPEED,
	cursorUntil,
}: CommandLineProps) => {
	const skipped = useContext(SkipContext);
	const visible = useReveal(delay);
	const [displayedCommand, setDisplayedCommand] = useState("");
	const [showCursor, setShowCursor] = useState(false);
	const [typingStarted, setTypingStarted] = useState(typingDelay === 0);
	const [isTyping, setIsTyping] = useState(false);

	useEffect(() => {
		if (!visible || skipped) return;
		setShowCursor(true);
		if (typingDelay > 0) {
			const timer = setTimeout(() => setTypingStarted(true), typingDelay);
			return () => clearTimeout(timer);
		}
	}, [visible, typingDelay, skipped]);

	useEffect(() => {
		if (cursorUntil === undefined || skipped) return;
		const timer = setTimeout(() => setShowCursor(false), cursorUntil);
		return () => clearTimeout(timer);
	}, [cursorUntil, skipped]);

	useEffect(() => {
		if (!visible || !typingStarted || skipped) return;

		let index = 0;
		setDisplayedCommand("");
		setShowCursor(true);
		setIsTyping(true);

		const interval = setInterval(() => {
			if (index < command.length) {
				index++;
				setDisplayedCommand(command.slice(0, index));
			} else {
				clearInterval(interval);
				setIsTyping(false);
			}
		}, typingSpeed);

		return () => clearInterval(interval);
	}, [visible, typingStarted, command, typingSpeed, skipped]);

	if (!visible) return null;

	// Skipped: the whole command, and the cursor as it is once typing has ended.
	const cursorShown = skipped ? cursorUntil === undefined : showCursor;

	return (
		<div className="mb-1">
			<Prompt />
			{highlightCommand(skipped ? command : displayedCommand)}
			{cursorShown && (
				<span className={isTyping ? "cursor cursor-solid" : "cursor"} />
			)}
		</div>
	);
};
