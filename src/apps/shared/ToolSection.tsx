import { type ReactNode, useEffect } from "react";
import { trackToolUse } from "./analytics";
import { type AppData, Section, type Theme } from "./index";

export function ToolSection({
	app,
	theme,
	children,
}: {
	app: AppData;
	theme: Theme;
	children: ReactNode;
}) {
	const { tool } = app;
	useEffect(() => {
		if (!tool) return;
		const section = document.getElementById("tool");
		if (!section) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) return;
			observer.disconnect();
			trackToolUse(app.slug, tool.title);
		});
		observer.observe(section);
		return () => observer.disconnect();
	}, [app.slug, tool]);
	if (!tool) throw new Error(`Missing tool for ${app.slug}`);
	return (
		<Section
			id="tool"
			className="scroll-mt-0"
			theme={theme}
			title={tool.title}
			intro={tool.answer}
			innerClassName="max-w-[61rem]"
		>
			{children}
			<div className="mt-10 max-w-[65ch]">
				<h3 className="font-app-display text-app-heading font-bold">
					How to use it
				</h3>
				<ol className="mt-4 mb-8 list-decimal space-y-2 pl-6">
					{tool.steps.map((step) => (
						<li key={step}>{step}</li>
					))}
				</ol>
				{tool.faq.map(({ q, a }) => (
					<article key={q} className="border-t border-app-line py-4">
						<h3 className="font-app-display text-app-heading font-bold">{q}</h3>
						<p className="mt-2 text-pretty text-app-muted">{a}</p>
					</article>
				))}
			</div>
		</Section>
	);
}
