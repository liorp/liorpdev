import type { ReactNode } from "react";
import { useReveal } from "../../hook";

type SectionHeaderProps = {
	children: ReactNode;
	delay?: number;
};

export const SectionHeader = ({ children, delay = 0 }: SectionHeaderProps) => {
	const visible = useReveal(delay);

	if (!visible) return null;

	return (
		<div className="section-header">
			{"// "}
			{children}
		</div>
	);
};
