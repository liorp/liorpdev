import { LIOR_ASCII } from "../../const";
import { useReveal } from "../../hook";

type AsciiArtProps = {
	delay?: number;
};

export const AsciiArt = ({ delay = 0 }: AsciiArtProps) => {
	const visible = useReveal(delay);

	if (!visible) return null;

	return (
		<pre className="ascii-art text-center my-6 terminal-glow">{LIOR_ASCII}</pre>
	);
};
