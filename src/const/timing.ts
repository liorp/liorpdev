export const TYPING_SPEED = 24;
const OUTPUT_DELAY = 80;
const SECTION_DELAY = 350;
const CMD_OUTPUT_DELAY = 550;

let nextDelay = 100;
export const intro = [
	"neofetch --ascii",
	"cat about.txt",
	"ls -la ./skills/",
	"ls -la ./projects/",
	"ls -la ~/apps",
	"head -n 3 ~/blog",
	"ls -la ./connect/",
].map((command, index) => {
	const delay = nextDelay;
	const typingDelay = index === 0 ? 0 : SECTION_DELAY;
	nextDelay =
		delay + typingDelay + command.length * TYPING_SPEED + OUTPUT_DELAY;
	if (index === 0 || command === "head -n 3 ~/blog")
		nextDelay += CMD_OUTPUT_DELAY;
	return { command, delay, typingDelay, outputDelay: nextDelay };
});

export const cursorDelay = nextDelay + 200;
