import { EnterFullScreenIcon, ExitFullScreenIcon } from "@radix-ui/react-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { useToolCore } from "../shared/useToolCore";
import { Prompter } from "./Prompter";
import { loadCore } from "./rules";

export default function ToolControls() {
	useToolCore(loadCore);
	const root = useRef<HTMLDivElement>(null);
	const [full, setFull] = useState(false);
	const [text, setText] = useState("");
	const paragraphs = useMemo(
		() =>
			text
				.trim()
				.split(/\n+/)
				.map((p) => p.trim().replace(/\s+/g, " ")),
		[text],
	);

	useEffect(() => {
		const changed = () => setFull(document.fullscreenElement === root.current);
		document.addEventListener("fullscreenchange", changed);
		return () => document.removeEventListener("fullscreenchange", changed);
	}, []);

	async function toggle() {
		if (document.fullscreenElement) await document.exitFullscreen();
		else if (full) setFull(false);
		else if (document.fullscreenEnabled && root.current) {
			try {
				await root.current.requestFullscreen();
			} catch {
				setFull(true);
			}
		} else setFull(true);
	}

	return (
		<div
			className="cue-hero cue-tool"
			ref={root}
			data-full={full}
			onKeyDown={(e) => {
				if (full && e.key === "Escape") setFull(false);
			}}
		>
			<Prompter
				paragraphs={text.trim() ? paragraphs : sample}
				fullScreenButton={
					<button type="button" className="cue-chip" onClick={toggle}>
						{full ? <ExitFullScreenIcon /> : <EnterFullScreenIcon />}
						{full ? "Exit full screen" : "Full screen"}
					</button>
				}
			>
				<label className="block font-semibold">
					Your script
					<textarea
						value={text}
						onChange={(e) => setText(e.currentTarget.value)}
						rows={4}
						placeholder="Paste or type your script here."
						className="mt-2 block w-full rounded-app border border-app-muted bg-app-surface p-3 text-base font-normal placeholder:text-app-muted"
					/>
				</label>
			</Prompter>
		</div>
	);
}
const sample = [
	"Your script appears here. Press play to start scrolling.",
	"Adjust the speed as you read. Tap the text to pause.",
];
