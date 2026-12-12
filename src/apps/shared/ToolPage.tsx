import type { ReactNode } from "react";
import { type AppData, Footer, Page, StoreButton, type Theme } from "./index";

export function ToolPage({
	app,
	theme,
	children,
}: {
	app: AppData;
	theme: Theme;
	children: ReactNode;
}) {
	const { tool } = app;
	if (!tool) throw new Error(`Missing tool for ${app.slug}`);
	return (
		<Page theme={theme}>
			<main id="main" className="mx-auto max-w-[61rem] px-app-gutter pb-16">
				<nav className="flex items-center justify-between border-b border-app-line py-3 text-app-small font-semibold">
					<a
						href={`/${app.slug}/`}
						className="flex min-h-11 items-center gap-3 hover:underline"
					>
						{app.icon && (
							<img
								width={36}
								height={36}
								src={app.icon}
								alt=""
								className="rounded-[22%]"
							/>
						)}
						{app.shortName}
					</a>
					<a href="#guide" className="py-2 underline underline-offset-4">
						How to use it
					</a>
				</nav>
				<h1 className="mt-8 text-balance font-app-display text-app-title font-bold">
					{tool.title}
				</h1>
				<p className="mt-3 mb-7 max-w-[65ch] text-pretty text-app-lead">
					{tool.answer}
				</p>
				{children}
				<section className="my-10 flex flex-wrap items-center justify-between gap-5 border-y border-app-line py-7">
					<div className="max-w-lg">
						<h2 className="font-app-display text-app-heading font-bold">
							<a
								href={`/${app.slug}/`}
								className="underline underline-offset-4"
							>
								{app.shortName} for iPhone
							</a>
						</h2>
						<p className="mt-2 text-app-muted">{tool.phone}</p>
					</div>
					<StoreButton app={app} theme={theme} />
				</section>
				<section id="guide" className="max-w-[65ch]">
					<h2 className="font-app-display text-app-heading font-bold">
						How to use it
					</h2>
					<ol className="mt-4 mb-8 list-decimal space-y-2 pl-6">
						{tool.steps.map((step) => (
							<li key={step}>{step}</li>
						))}
					</ol>
					{tool.faq.map(({ q, a }) => (
						<details key={q} className="border-t border-app-line py-3">
							<summary className="cursor-pointer py-1 font-semibold">
								{q}
							</summary>
							<p className="mt-2 text-app-muted">{a}</p>
						</details>
					))}
				</section>
			</main>
			<Footer app={app} theme={theme} />
		</Page>
	);
}
