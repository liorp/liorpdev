import type { ReactNode } from "react";
import { useReveal } from "../../hook";

type TerminalLineProps = {
	children: ReactNode;
	delay?: number;
};

export const TerminalLine = ({ children, delay = 0 }: TerminalLineProps) => {
	const visible = useReveal(delay);

	if (!visible) return null;

	return <div>{children}</div>;
};
